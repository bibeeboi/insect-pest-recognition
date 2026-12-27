from __future__ import annotations

from fastapi import APIRouter

from app.api.routes import analytics, catalog, health, models, predictions, scans, settings

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health.router)
api_router.include_router(catalog.router)
api_router.include_router(predictions.router)
api_router.include_router(scans.router)
api_router.include_router(analytics.router)
api_router.include_router(models.router)
api_router.include_router(settings.router)
