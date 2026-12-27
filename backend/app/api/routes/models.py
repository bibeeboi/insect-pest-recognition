from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, HTTPException, Path
from fastapi.responses import FileResponse

from app.schemas.analytics import ModelComparisonResponse
from app.schemas.health import ModelStatus
from app.services.analytics_service import (
    get_confusion_matrix_file,
    get_model_comparison,
    get_training_comparison_file,
)
from app.services.model_service import get_model_service

router = APIRouter(prefix="/models", tags=["models"])


@router.get("/status", response_model=list[ModelStatus])
def model_status() -> list[dict]:
    return get_model_service().status()


@router.get("/comparison", response_model=ModelComparisonResponse)
def model_comparison() -> dict:
    return get_model_comparison()


@router.get("/confusion-matrix/{model_key}")
def confusion_matrix(model_key: Annotated[str, Path(max_length=32)]) -> FileResponse:
    path = get_confusion_matrix_file(model_key)
    if path is None:
        raise HTTPException(
            status_code=404, detail="Confusion matrix tidak tersedia."
        )
    return FileResponse(path, media_type="image/png")


@router.get("/training-comparison")
def training_comparison() -> FileResponse:
    path = get_training_comparison_file()
    if path is None:
        raise HTTPException(
            status_code=404,
            detail="Grafik perbandingan training tidak tersedia.",
        )
    return FileResponse(path, media_type="image/png")
