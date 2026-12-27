from __future__ import annotations

from fastapi import APIRouter

from app.core.config import get_dataset_root
from app.schemas.health import HealthResponse
from app.services.model_service import get_model_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health() -> dict:
    service = get_model_service()
    models_status = service.status()
    any_loaded = any(item["loaded"] for item in models_status)
    dataset_root = get_dataset_root()
    return {
        "status": "ok" if any_loaded else "degraded",
        "app": "AgroVision AI API",
        "version": "1.0.0",
        "device": str(service.device),
        "models": models_status,
        "dataset_root_available": bool(dataset_root and dataset_root.exists()),
    }
