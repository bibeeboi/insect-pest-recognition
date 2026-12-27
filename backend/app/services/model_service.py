from __future__ import annotations

import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from uuid import uuid4

import numpy as np
import torch
import torch.nn.functional as F
from matplotlib import colormaps
from PIL import Image
from torch import nn
from torchvision import models, transforms

from app.core.config import (
    CHECKPOINT_PATHS,
    MODEL_DEVICE,
    MODEL_DISPLAY_NAMES,
    MODEL_ORDER,
    MODEL_SHORT_NAMES,
    STATUS_LABELS,
    UPLOADS_DIR,
)
from app.services.catalog_service import get_classes_by_index


class ModelUnavailableError(RuntimeError):
    pass


@dataclass
class LoadedModel:
    key: str
    model: nn.Module
    target_layer: nn.Module
    transform: transforms.Compose
    device: torch.device
    class_names: list[str]
    index_to_class_id: dict[str, int]
    parameter_count: int
    checkpoint_epoch: int | None = None
    checkpoint_val_acc: float | None = None
    checkpoint_val_loss: float | None = None
    error: str | None = None


class ModelService:
    def __init__(self) -> None:
        self.device = self._resolve_device()
        self._models: dict[str, LoadedModel] = {}
        self._errors: dict[str, str] = {}
        self._lock = threading.Lock()
        self._loaded = False

    @staticmethod
    def _resolve_device() -> torch.device:
        preference = MODEL_DEVICE.strip().lower()
        if preference == "cpu":
            return torch.device("cpu")
        if preference.startswith("cuda") and torch.cuda.is_available():
            return torch.device("cuda")
        return torch.device("cuda" if torch.cuda.is_available() else "cpu")

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def load(self) -> None:
        if self._loaded:
            return
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        for key in MODEL_ORDER:
            self._load_model(key)
        self._loaded = True

    def _load_model(self, key: str) -> None:
        path = CHECKPOINT_PATHS[key]
        if not path.exists():
            self._errors[key] = f"Checkpoint tidak ditemukan: {path}"
            return

        try:
            checkpoint = torch.load(path, map_location="cpu", weights_only=False)
            state_dict = checkpoint.get("state_dict", checkpoint)
            num_classes = int(checkpoint.get("num_classes", 102))

            if key == "efficientnet_b0":
                model = models.efficientnet_b0(weights=None)
                in_features = model.classifier[1].in_features
                model.classifier[1] = nn.Linear(in_features, num_classes)
                target_layer = model.features[-1]
            elif key == "mobilenet_v2":
                model = models.mobilenet_v2(weights=None)
                in_features = model.classifier[1].in_features
                model.classifier[1] = nn.Linear(in_features, num_classes)
                target_layer = model.features[-1]
            else:
                raise ValueError(f"Model tidak dikenal: {key}")

            if all(k.startswith("module.") for k in state_dict):
                state_dict = {k.removeprefix("module."): v for k, v in state_dict.items()}
            model.load_state_dict(state_dict, strict=True)
            model.to(self.device)
            model.eval()

            preprocessing = checkpoint.get("preprocessing") or {}
            resize = tuple(preprocessing.get("resize", [224, 224]))
            mean = preprocessing.get("normalize_mean", [0.485, 0.456, 0.406])
            std = preprocessing.get("normalize_std", [0.229, 0.224, 0.225])
            transform = transforms.Compose(
                [
                    transforms.Resize(resize),
                    transforms.ToTensor(),
                    transforms.Normalize(mean=mean, std=std),
                ]
            )

            class_names = list(checkpoint.get("class_names") or [])
            index_to_class_id = {
                str(k): int(v)
                for k, v in (checkpoint.get("index_to_class_id") or {}).items()
            }
            fallback = {
                str(item.target_index): item.class_id
                for item in get_classes_by_index().values()
            }
            if not index_to_class_id:
                index_to_class_id = fallback

            warmup = torch.zeros(1, 3, 224, 224, device=self.device)
            with torch.inference_mode():
                model(warmup)
            if self.device.type == "cuda":
                torch.cuda.synchronize()

            self._models[key] = LoadedModel(
                key=key,
                model=model,
                target_layer=target_layer,
                transform=transform,
                device=self.device,
                class_names=class_names,
                index_to_class_id=index_to_class_id,
                parameter_count=sum(p.numel() for p in model.parameters()),
                checkpoint_epoch=checkpoint.get("epoch"),
                checkpoint_val_acc=checkpoint.get("val_acc"),
                checkpoint_val_loss=checkpoint.get("val_loss"),
            )
            self._errors.pop(key, None)
        except Exception as exc:  # noqa: BLE001
            self._errors[key] = f"Gagal memuat model {key}: {exc}"

    def is_ready(self, key: str) -> bool:
        return key in self._models

    def unavailable_reason(self, key: str) -> str:
        return self._errors.get(key, f"Model {key} belum dimuat.")

    def status(self) -> list[dict]:
        items: list[dict] = []
        for key in MODEL_ORDER:
            loaded = self._models.get(key)
            checkpoint_path = CHECKPOINT_PATHS[key]
            exists = checkpoint_path.exists()
            items.append(
                {
                    "key": key,
                    "display_name": MODEL_DISPLAY_NAMES[key],
                    "short_name": MODEL_SHORT_NAMES[key],
                    "loaded": loaded is not None,
                    "error": self._errors.get(key),
                    "checkpoint_present": exists,
                    "checkpoint_size_mb": round(
                        checkpoint_path.stat().st_size / (1024 * 1024), 2
                    )
                    if exists
                    else None,
                    "parameter_count": loaded.parameter_count if loaded else None,
                    "device": str(self.device) if loaded else None,
                    "best_epoch": loaded.checkpoint_epoch if loaded else None,
                    "checkpoint_val_acc": loaded.checkpoint_val_acc if loaded else None,
                }
            )
        return items

    def _index_to_class(self, loaded: LoadedModel, index: int) -> dict:
        index = int(index)
        class_id = loaded.index_to_class_id.get(str(index), index + 1)
        if loaded.class_names and index < len(loaded.class_names):
            name = loaded.class_names[index]
        else:
            info = get_classes_by_index().get(index)
            name = info.name if info else f"Kelas {class_id}"
        return {"target_index": index, "class_id": int(class_id), "name": name}

    def predict(
        self,
        image: Image.Image,
        model_key: str,
        top_k: int = 5,
        explain: bool = True,
    ) -> dict:
        loaded = self._models.get(model_key)
        if loaded is None:
            reason = self._errors.get(model_key, "Model belum dimuat.")
            raise ModelUnavailableError(reason)

        image = image.convert("RGB")
        preprocess_start = time.perf_counter()
        tensor = loaded.transform(image).unsqueeze(0).to(loaded.device)
        if loaded.device.type == "cuda":
            torch.cuda.synchronize()
        preprocess_ms = (time.perf_counter() - preprocess_start) * 1000

        with self._lock:
            if loaded.device.type == "cuda":
                torch.cuda.synchronize()
            infer_start = time.perf_counter()
            with torch.inference_mode():
                logits = loaded.model(tensor)
            if loaded.device.type == "cuda":
                torch.cuda.synchronize()
            inference_ms = (time.perf_counter() - infer_start) * 1000

        probabilities = torch.softmax(logits, dim=1)[0].detach().cpu()
        k = max(1, min(int(top_k), probabilities.shape[0]))
        values, indices = torch.topk(probabilities, k=k)

        predictions = []
        for probability, index in zip(values.tolist(), indices.tolist()):
            info = self._index_to_class(loaded, index)
            predictions.append(
                {
                    **info,
                    "probability": round(float(probability), 6),
                }
            )

        heatmap_url: str | None = None
        explain_ms = 0.0
        if explain:
            explain_start = time.perf_counter()
            top_index = int(indices[0].item())
            with self._lock:
                cam = self._compute_gradcam(loaded, tensor, top_index)
            if cam is not None:
                filename = f"heatmap_{uuid4().hex}_{model_key}.png"
                self._render_overlay(image, cam, UPLOADS_DIR / filename)
                heatmap_url = f"/media/{filename}"
            if loaded.device.type == "cuda":
                torch.cuda.synchronize()
            explain_ms = (time.perf_counter() - explain_start) * 1000

        return {
            "model_key": model_key,
            "display_name": MODEL_DISPLAY_NAMES[model_key],
            "short_name": MODEL_SHORT_NAMES[model_key],
            "predictions": predictions,
            "top1": predictions[0] if predictions else None,
            "inference_ms": round(inference_ms, 2),
            "preprocess_ms": round(preprocess_ms, 2),
            "explain_ms": round(explain_ms, 2),
            "heatmap_url": heatmap_url,
        }

    def predict_many(
        self,
        image: Image.Image,
        model_keys: list[str],
        top_k: int = 5,
        explain: bool = True,
    ) -> dict[str, dict]:
        return {
            key: self.predict(image, key, top_k=top_k, explain=explain)
            for key in model_keys
        }

    def _compute_gradcam(
        self, loaded: LoadedModel, tensor: torch.Tensor, class_index: int
    ) -> np.ndarray | None:
        activations: dict[str, torch.Tensor] = {}
        gradients: dict[str, torch.Tensor] = {}

        def forward_hook(_module: nn.Module, _inputs: tuple, output: torch.Tensor) -> None:
            activations["value"] = output.detach()
            if output.requires_grad:
                output.register_hook(
                    lambda grad: gradients.__setitem__("value", grad.detach())
                )

        handle = loaded.target_layer.register_forward_hook(forward_hook)
        try:
            loaded.model.zero_grad(set_to_none=True)
            with torch.enable_grad():
                logits = loaded.model(tensor)
                score = logits[0, class_index]
                score.backward()
        finally:
            handle.remove()
            loaded.model.zero_grad(set_to_none=True)

        activation = activations.get("value")
        gradient = gradients.get("value")
        if activation is None or gradient is None:
            return None

        weights = gradient.mean(dim=(2, 3), keepdim=True)
        cam = (weights * activation).sum(dim=1, keepdim=True)
        cam = F.relu(cam)
        cam = F.interpolate(cam, size=(224, 224), mode="bilinear", align_corners=False)
        cam = cam[0, 0]
        maximum = cam.max()
        minimum = cam.min()
        cam = (cam - minimum) / (maximum - minimum + 1e-8)
        return cam.detach().cpu().numpy()

    @staticmethod
    def _render_overlay(image: Image.Image, cam: np.ndarray, destination: Path) -> None:
        base = image.resize((224, 224), Image.Resampling.BILINEAR).convert("RGB")
        base_array = np.asarray(base, dtype=np.float32)
        heatmap = colormaps["inferno"](cam)[..., :3] * 255.0
        blended = (base_array * 0.55 + heatmap * 0.45).clip(0, 255).astype(np.uint8)
        destination.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(blended).save(destination, format="PNG")


def compute_consensus(
    results: dict[str, dict],
    mode: str,
    threshold: float,
) -> dict:
    keys = list(results.keys())
    if len(keys) == 2:
        efficientnet = results.get("efficientnet_b0")
        mobilenet = results.get("mobilenet_v2")
        if efficientnet is not None and mobilenet is not None:
            eff_top = efficientnet["predictions"][0]
            mob_top = mobilenet["predictions"][0]
            agreed = eff_top["class_id"] == mob_top["class_id"]
            if agreed:
                confidence = (eff_top["probability"] + mob_top["probability"]) / 2
                status = "verified" if confidence >= threshold else "expert_check"
                message = (
                    "Kedua model sepakat dengan keyakinan tinggi."
                    if status == "verified"
                    else "Model sepakat, tetapi keyakinan di bawah ambang batas. Perlu verifikasi ahli."
                )
                top_class = dict(eff_top)
                top_class["probability"] = round(confidence, 6)
            else:
                agreed = False
                status = "disagreement"
                top_class = dict(
                    eff_top if eff_top["probability"] >= mob_top["probability"] else mob_top
                )
                confidence = max(eff_top["probability"], mob_top["probability"])
                message = (
                    "Kedua model memprediksi kelas berbeda. Tinjau visualisasi area deteksi untuk menilai lebih lanjut."
                )
            return {
                "status": status,
                "label": STATUS_LABELS[status],
                "agreed": agreed,
                "confidence": round(float(confidence), 6),
                "top_class": top_class,
                "threshold": round(float(threshold), 4),
                "message": message,
            }

    only = next(iter(results.values()))
    top = only["predictions"][0]
    status = "verified" if top["probability"] >= threshold else "expert_check"
    message = (
        "Keyakinan model di atas ambang batas."
        if status == "verified"
        else "Keyakinan model di bawah ambang batas. Perlu verifikasi ahli."
    )
    return {
        "status": status,
        "label": STATUS_LABELS[status],
        "agreed": True,
        "confidence": round(float(top["probability"]), 6),
        "top_class": dict(top),
        "threshold": round(float(threshold), 4),
        "message": message,
    }


_service: ModelService | None = None
_service_lock = threading.Lock()


def get_model_service() -> ModelService:
    global _service
    if _service is None:
        with _service_lock:
            if _service is None:
                _service = ModelService()
    return _service
