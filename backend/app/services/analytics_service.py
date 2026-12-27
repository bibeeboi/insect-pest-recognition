from __future__ import annotations

import csv
from functools import lru_cache
from pathlib import Path

from app.core.config import (
    EVALUATION_DIR,
    MODEL_DISPLAY_NAMES,
    MODEL_ORDER,
    MODEL_SHORT_NAMES,
    PROJECT_ROOT,
    load_experiment_config,
)
from app.services.catalog_service import get_class_metrics, get_classes

COMPARISON_CSV = EVALUATION_DIR / "comparison_results.csv"
TRAINING_COMPARISON_FILE = EVALUATION_DIR / "training_comparison.png"
HISTORY_FILES = {
    "efficientnet_b0": PROJECT_ROOT / "efficientnet_b0" / "training_history.csv",
    "mobilenet_v2": PROJECT_ROOT / "mobilenetv2" / "training_history.csv",
}
CONFUSION_MATRIX_FILES = {
    "efficientnet_b0": EVALUATION_DIR / "confusion_matrix_efficientnet.png",
    "mobilenet_v2": EVALUATION_DIR / "confusion_matrix_mobilenet.png",
}


@lru_cache(maxsize=1)
def _read_comparison_table() -> dict[str, dict[str, float]]:
    table: dict[str, dict[str, float]] = {key: {} for key in MODEL_ORDER}
    if not COMPARISON_CSV.exists():
        return table
    with COMPARISON_CSV.open("r", encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            metric = (row.get("Metric") or "").strip()
            for key, column in (
                ("efficientnet_b0", "EfficientNet-B0"),
                ("mobilenet_v2", "MobileNetV2"),
            ):
                value = row.get(column)
                if metric and value not in (None, ""):
                    try:
                        table[key][metric] = float(value)
                    except ValueError:
                        continue
    return table


def _read_history(path: Path) -> list[dict]:
    if not path.exists():
        return []
    points: list[dict] = []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            points.append(
                {
                    "epoch": int(float(row["epoch"])),
                    "stage": row["stage"],
                    "learning_rate": float(row["learning_rate"]),
                    "train_loss": round(float(row["train_loss"]), 6),
                    "train_acc": round(float(row["train_acc"]), 6),
                    "val_loss": round(float(row["val_loss"]), 6),
                    "val_acc": round(float(row["val_acc"]), 6),
                    "epoch_time_sec": round(float(row["epoch_time_sec"]), 2),
                    "is_best": row["is_best"].strip().lower() in {"true", "1", "yes"},
                }
            )
    return points


@lru_cache(maxsize=1)
def get_dataset_summary() -> dict:
    config = load_experiment_config()
    validation = config.get("dataset_validation", {})
    splits_cfg = validation.get("splits", {})
    splits = {
        name: {
            "samples": info.get("samples"),
            "classes_present": info.get("classes_present"),
        }
        for name, info in splits_cfg.items()
    }
    total = sum(int(info.get("samples") or 0) for info in splits_cfg.values())
    num_classes = int(config.get("num_classes", 102))
    return {
        "num_classes": num_classes,
        "total_images": total,
        "splits": splits,
        "validation_status": validation.get("validation_status"),
        "image_size": config.get("hyperparameters", {}).get("image_size", 224),
        "mean_images_per_class": round(total / num_classes, 1) if num_classes else None,
        "device": config.get("device", {}).get("name"),
    }


@lru_cache(maxsize=1)
def get_per_class_gaps() -> list[dict]:
    metrics = get_class_metrics()
    gaps: list[dict] = []
    for pest in get_classes():
        model_metrics = metrics.get(pest.class_id, {})
        eff = model_metrics.get("efficientnet_b0")
        mob = model_metrics.get("mobilenet_v2")
        if not eff or not mob:
            continue
        eff_f1 = float(eff.get("f1_score", 0.0))
        mob_f1 = float(mob.get("f1_score", 0.0))
        gaps.append(
            {
                "class_id": pest.class_id,
                "name": pest.name,
                "efficientnet_f1": eff_f1,
                "mobilenet_f1": mob_f1,
                "difference": round(eff_f1 - mob_f1, 4),
            }
        )
    gaps.sort(key=lambda item: abs(item["difference"]), reverse=True)
    return gaps[:8]


@lru_cache(maxsize=1)
def get_protocol() -> dict:
    config = load_experiment_config()
    hp = config.get("hyperparameters", {})
    return {
        "image_size": hp.get("image_size"),
        "batch_size": hp.get("batch_size"),
        "max_epochs": hp.get("max_epochs"),
        "feature_extraction_epochs": hp.get("feature_extraction_epochs"),
        "early_stopping_patience": hp.get("early_stopping_patience"),
        "optimizer": hp.get("optimizer"),
        "loss_function": hp.get("loss_function"),
        "learning_rate_head": hp.get("learning_rate_head"),
        "learning_rate_finetune": hp.get("learning_rate_finetune"),
        "augmentation": hp.get("augmentation"),
        "checkpoint_selection": hp.get("checkpoint_selection"),
        "inference_time_definition": hp.get("inference_time_definition"),
    }


@lru_cache(maxsize=1)
def get_model_comparison() -> dict:
    comparison = _read_comparison_table()
    config = load_experiment_config()
    training_cfg = config.get("training", {})
    models_payload: list[dict] = []
    for key in MODEL_ORDER:
        values = comparison.get(key, {})
        cfg = training_cfg.get(key, {})
        parameter_count = values.get("Parameter Count")
        models_payload.append(
            {
                "key": key,
                "display_name": MODEL_DISPLAY_NAMES[key],
                "short_name": MODEL_SHORT_NAMES[key],
                "accuracy": values.get("Accuracy"),
                "precision_macro": values.get("Precision (Macro)"),
                "recall_macro": values.get("Recall (Macro)"),
                "f1_macro": values.get("F1-score (Macro)"),
                "training_duration_sec": values.get("Training Duration (s)"),
                "inference_ms_per_image": values.get("Inference Time (ms/image)"),
                "model_size_mb": values.get("Model Size (MB)"),
                "parameter_count": int(parameter_count)
                if parameter_count is not None
                else None,
                "best_epoch": cfg.get("best_epoch"),
                "best_stage": cfg.get("best_stage"),
                "best_val_acc": cfg.get("best_val_acc"),
                "best_val_loss": cfg.get("best_val_loss"),
                "epochs_run": cfg.get("epochs_run"),
                "confusion_matrix_url": f"/api/v1/models/confusion-matrix/{key}",
                "history": _read_history(HISTORY_FILES[key]),
            }
        )
    return {
        "models": models_payload,
        "dataset": get_dataset_summary(),
        "per_class_gaps": get_per_class_gaps(),
        "protocol": get_protocol(),
        "training_comparison_url": "/api/v1/models/training-comparison",
    }


def get_analytics_summary() -> dict:
    from app.services.scan_service import get_scan_stats

    comparison = get_model_comparison()
    return {
        "scans": get_scan_stats(),
        "models": comparison["models"],
        "dataset": comparison["dataset"],
        "per_class_gaps": comparison["per_class_gaps"],
        "protocol": comparison["protocol"],
    }


def get_confusion_matrix_file(model_key: str) -> Path | None:
    path = CONFUSION_MATRIX_FILES.get(model_key)
    return path if path and path.exists() else None


def get_training_comparison_file() -> Path | None:
    return TRAINING_COMPARISON_FILE if TRAINING_COMPARISON_FILE.exists() else None
