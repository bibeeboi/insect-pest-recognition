from __future__ import annotations

import csv
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from app.core.config import (
    CLASS_MAPPING_PATH,
    EVALUATION_DIR,
    MODEL_ORDER,
    get_dataset_root,
    load_experiment_config,
)
from app.services.guidance_service import build_guidance

REPORT_FILES: dict[str, Path] = {
    "efficientnet_b0": EVALUATION_DIR / "classification_report_efficientnet.csv",
    "mobilenet_v2": EVALUATION_DIR / "classification_report_mobilenet.csv",
}


@dataclass(frozen=True)
class PestClass:
    class_id: int
    target_index: int
    name: str


@lru_cache(maxsize=1)
def get_classes() -> list[PestClass]:
    rows: list[PestClass] = []
    with CLASS_MAPPING_PATH.open("r", encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            rows.append(
                PestClass(
                    class_id=int(row["class_id"]),
                    target_index=int(row["target_index"]),
                    name=row["class_name"].strip(),
                )
            )
    rows.sort(key=lambda item: item.target_index)
    if len(rows) != 102:
        raise RuntimeError(
            f"Expected 102 classes in {CLASS_MAPPING_PATH}, found {len(rows)}"
        )
    return rows


@lru_cache(maxsize=1)
def get_classes_by_id() -> dict[int, PestClass]:
    return {item.class_id: item for item in get_classes()}


@lru_cache(maxsize=1)
def get_classes_by_index() -> dict[int, PestClass]:
    return {item.target_index: item for item in get_classes()}


@lru_cache(maxsize=1)
def get_class_metrics() -> dict[int, dict[str, dict[str, float]]]:
    metrics: dict[int, dict[str, dict[str, float]]] = {}
    for model_key in MODEL_ORDER:
        path = REPORT_FILES[model_key]
        if not path.exists():
            continue
        with path.open("r", encoding="utf-8-sig", newline="") as handle:
            for row in csv.DictReader(handle):
                raw_class_id = (row.get("class_id") or "").strip()
                if not raw_class_id.isdigit():
                    continue
                class_id = int(raw_class_id)
                metrics.setdefault(class_id, {})[model_key] = {
                    "precision": round(float(row["precision"]), 4),
                    "recall": round(float(row["recall"]), 4),
                    "f1_score": round(float(row["f1_score"]), 4),
                    "support": int(float(row["support"])),
                    "predicted_count": int(float(row["predicted_count"])),
                }
    return metrics


@lru_cache(maxsize=1)
def get_sample_images() -> dict[int, Path]:
    root = get_dataset_root()
    if root is None:
        return {}

    annotation_file: Path | None = None
    configured = load_experiment_config().get("annotation_files", {}).get("test")
    if configured and Path(configured).exists():
        annotation_file = Path(configured)
    elif (root / "test.txt").exists():
        annotation_file = root / "test.txt"

    image_dir = root / "images" / "test"
    if annotation_file is None or not image_dir.exists():
        return {}

    by_index = {item.target_index: item.class_id for item in get_classes()}
    images_by_index: dict[int, Path] = {}

    with annotation_file.open("r", encoding="utf-8") as handle:
        for line in handle:
            parts = line.split()
            if len(parts) < 2:
                continue
            filename, raw_label = parts[0], parts[1]
            try:
                target_index = int(raw_label)
            except ValueError:
                continue
            if target_index not in by_index or target_index in images_by_index:
                continue
            candidate = image_dir / filename
            if candidate.exists():
                images_by_index[target_index] = candidate

    return {
        by_index[target_index]: path
        for target_index, path in images_by_index.items()
    }


def get_sample_image(class_id: int) -> Path | None:
    return get_sample_images().get(class_id)


def _serialize_class(
    item: PestClass, metrics: dict[str, dict[str, float]], include_sample: bool
) -> dict:
    payload = {
        "class_id": item.class_id,
        "target_index": item.target_index,
        "name": item.name,
        "label": f"#{item.class_id:03d}",
        "metrics": metrics,
    }
    if include_sample and item.class_id in get_sample_images():
        payload["sample_url"] = f"/api/v1/classes/{item.class_id}/sample"
    else:
        payload["sample_url"] = None
    return payload


def list_classes(
    query: str | None = None,
    limit: int = 102,
    offset: int = 0,
) -> tuple[list[dict], int]:
    classes = get_classes()
    class_metrics = get_class_metrics()
    if query and query.strip():
        needle = query.strip().lower()
        classes = [
            item
            for item in classes
            if needle in item.name.lower() or str(item.class_id) == needle
        ]

    total = len(classes)
    page = classes[offset : offset + limit]
    items = [
        _serialize_class(item, class_metrics.get(item.class_id, {}), True)
        for item in page
    ]
    return items, total


def get_class_detail(class_id: int) -> dict | None:
    item = get_classes_by_id().get(class_id)
    if item is None:
        return None
    detail = _serialize_class(
        item, get_class_metrics().get(class_id, {}), include_sample=True
    )
    detail["guidance"] = build_guidance(item.name)
    return detail
