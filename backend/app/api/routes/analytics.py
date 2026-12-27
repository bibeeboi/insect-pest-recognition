from __future__ import annotations

from fastapi import APIRouter

from app.schemas.analytics import AnalyticsSummaryResponse
from app.services.analytics_service import get_analytics_summary

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummaryResponse)
def analytics_summary() -> dict:
    return get_analytics_summary()
