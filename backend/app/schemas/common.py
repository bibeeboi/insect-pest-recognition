from __future__ import annotations

from pydantic import BaseModel


class PredictionItem(BaseModel):
    class_id: int
    target_index: int
    name: str
    probability: float


class GuidanceInfo(BaseModel):
    category: str
    summary: str
    steps: list[str]
    disclaimer: str


class ImageInfo(BaseModel):
    url: str
    stored_filename: str | None = None
    filename: str | None = None
    width: int | None = None
    height: int | None = None
    size_bytes: int | None = None
