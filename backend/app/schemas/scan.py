from __future__ import annotations

from pydantic import BaseModel, Field

from app.schemas.common import GuidanceInfo, ImageInfo, PredictionItem
from app.schemas.prediction import ConsensusInfo, ModelPrediction


class ScanTopClass(BaseModel):
    class_id: int | None = None
    name: str | None = None
    probability: float | None = None


class ScanConfirmed(BaseModel):
    class_id: int
    name: str
    confirmed_at: str | None = None
    note: str | None = None


class ScanModelSummary(BaseModel):
    model_key: str
    display_name: str | None = None
    top_class: PredictionItem | None = None
    inference_ms: float | None = None
    heatmap_url: str | None = None


class ScanSummary(BaseModel):
    id: str
    created_at: str
    image_url: str
    model_mode: str
    status: str
    status_label: str
    system_status: str
    top_class: ScanTopClass
    agreed: bool
    max_confidence: float | None = None
    total_ms: float | None = None
    confirmed: ScanConfirmed | None = None
    models: list[ScanModelSummary]


class ScanCounts(BaseModel):
    all: int
    verified: int
    expert_check: int
    disagreement: int


class ScanListResponse(BaseModel):
    items: list[ScanSummary]
    total: int
    counts: ScanCounts


class ConfirmRequest(BaseModel):
    class_id: int | None = None
    note: str | None = Field(default=None, max_length=500)


class ScanDetail(BaseModel):
    id: str
    created_at: str
    status: str
    status_label: str
    system_status: str
    system_status_label: str
    mode: str
    total_ms: float
    image: ImageInfo
    results: dict[str, ModelPrediction]
    consensus: ConsensusInfo
    guidance: GuidanceInfo
    confirmed: ScanConfirmed | None = None
