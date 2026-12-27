from __future__ import annotations

import json
import os
from functools import lru_cache
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_ROOT = BACKEND_DIR.parent

DATA_DIR = Path(os.getenv("AGROVISION_DATA_DIR", str(BACKEND_DIR / "data"))).resolve()
UPLOADS_DIR = DATA_DIR / "uploads"
DB_PATH = DATA_DIR / "scans.db"

EVALUATION_DIR = Path(
    os.getenv("AGROVISION_EVALUATION_DIR", str(PROJECT_ROOT / "evaluation"))
).resolve()
EXPERIMENT_CONFIG_PATH = PROJECT_ROOT / "experiment_config.json"
CLASS_MAPPING_PATH = PROJECT_ROOT / "class_mapping.csv"

CHECKPOINT_PATHS: dict[str, Path] = {
    "efficientnet_b0": Path(
        os.getenv(
            "AGROVISION_EFFICIENTNET_CHECKPOINT",
            str(PROJECT_ROOT / "efficientnet_b0" / "best_model.pth"),
        )
    ).resolve(),
    "mobilenet_v2": Path(
        os.getenv(
            "AGROVISION_MOBILENET_CHECKPOINT",
            str(PROJECT_ROOT / "mobilenetv2" / "best_model.pth"),
        )
    ).resolve(),
}

MODEL_ORDER = ("efficientnet_b0", "mobilenet_v2")
MODEL_DISPLAY_NAMES = {
    "efficientnet_b0": "EfficientNet-B0",
    "mobilenet_v2": "MobileNetV2",
}
MODEL_SHORT_NAMES = {
    "efficientnet_b0": "EfficientNet",
    "mobilenet_v2": "MobileNetV2",
}

MODEL_DEVICE = os.getenv("AGROVISION_DEVICE", "auto")
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "AGROVISION_CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]
CORS_ORIGIN_REGEX = os.getenv(
    "AGROVISION_CORS_ORIGIN_REGEX",
    r"https?://(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d{1,3}\.\d{1,3}|"
    r"10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})"
    r"(:\d+)?",
)

MAX_UPLOAD_BYTES = int(
    os.getenv("AGROVISION_MAX_UPLOAD_BYTES", str(10 * 1024 * 1024))
)

DEFAULT_MODE = "both"
DEFAULT_TOP_K = 5
DEFAULT_CONFIDENCE_THRESHOLD = 0.60
VALID_MODES = {"efficientnet_b0", "mobilenet_v2", "both"}

STATUS_LABELS = {
    "verified": "Terverifikasi",
    "expert_check": "Perlu Cek Ahli",
    "disagreement": "Beda Prediksi",
}
STATUS_ORDER = ("verified", "expert_check", "disagreement")


@lru_cache(maxsize=1)
def load_experiment_config() -> dict:
    try:
        return json.loads(EXPERIMENT_CONFIG_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}


@lru_cache(maxsize=1)
def get_dataset_root() -> Path | None:
    env_root = os.getenv("AGROVISION_DATASET_ROOT")
    if env_root:
        return Path(env_root)

    config = load_experiment_config()
    configured = config.get("dataset_root")
    if configured:
        return Path(configured)

    parent = PROJECT_ROOT.parent
    return parent if parent.exists() else None
