from __future__ import annotations

from pydantic import BaseModel

from app.schemas.common import GuidanceInfo, ImageInfo, PredictionItem


class ModelPrediction(BaseModel):
    model_key: str
    display_name: str
    short_name: str
    predictions: list[PredictionItem]
    top1: PredictionItem | None = None
    inference_ms: float
    preprocess_ms: float
    explain_ms: float
    heatmap_url: str | None = None


class ConsensusInfo(BaseModel):
    status: str
    label: str
    agreed: bool
    confidence: float
    top_class: PredictionItem
    threshold: float
    message: str


class PredictResponse(BaseModel):
    scan_id: str | None = None
    created_at: str | None = None
    saved: bool
    mode: str
    total_ms: float
    image: ImageInfo
    results: dict[str, ModelPrediction]
    consensus: ConsensusInfo
    guidance: GuidanceInfo
