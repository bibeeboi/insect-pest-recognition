from __future__ import annotations

from pydantic import BaseModel

from app.schemas.common import GuidanceInfo


class ClassInfo(BaseModel):
    class_id: int
    target_index: int
    name: str
    label: str
    metrics: dict[str, dict[str, float | int]]
    sample_url: str | None = None


class ClassDetail(ClassInfo):
    guidance: GuidanceInfo


class ClassListResponse(BaseModel):
    items: list[ClassInfo]
    total: int
    total_classes: int
