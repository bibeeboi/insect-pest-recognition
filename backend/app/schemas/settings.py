from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Mode = Literal["efficientnet_b0", "mobilenet_v2", "both"]


class Settings(BaseModel):
    default_mode: Mode = "both"
    top_k: int = Field(default=5, ge=1, le=10)
    show_heatmap: bool = True
    auto_save_history: bool = True
    confidence_threshold: float = Field(default=0.6, ge=0.1, le=0.95)


class SettingsUpdate(BaseModel):
    default_mode: Mode | None = None
    top_k: int | None = Field(default=None, ge=1, le=10)
    show_heatmap: bool | None = None
    auto_save_history: bool | None = None
    confidence_threshold: float | None = Field(default=None, ge=0.1, le=0.95)
