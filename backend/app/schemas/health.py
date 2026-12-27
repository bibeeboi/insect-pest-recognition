from __future__ import annotations

from pydantic import BaseModel


class ModelStatus(BaseModel):
    key: str
    display_name: str
    short_name: str
    loaded: bool
    error: str | None = None
    checkpoint_present: bool
    checkpoint_size_mb: float | None = None
    parameter_count: int | None = None
    device: str | None = None
    best_epoch: int | None = None
    checkpoint_val_acc: float | None = None


class HealthResponse(BaseModel):
    status: str
    app: str
    version: str
    device: str | None = None
    models: list[ModelStatus]
    dataset_root_available: bool


class ApiInfo(BaseModel):
    name: str
    version: str
