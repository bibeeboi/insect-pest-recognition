from __future__ import annotations

from fastapi import APIRouter

from app.schemas.settings import Settings, SettingsUpdate
from app.services import settings_service

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=Settings)
def get_settings() -> dict:
    return settings_service.get_settings()


@router.put("", response_model=Settings)
def update_settings(payload: SettingsUpdate) -> dict:
    values = payload.model_dump(exclude_none=True)
    return settings_service.update_settings(values)
