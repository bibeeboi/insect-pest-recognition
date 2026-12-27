from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.router import api_router
from app.core.config import CORS_ORIGIN_REGEX, CORS_ORIGINS, UPLOADS_DIR
from app.core.database import init_storage
from app.schemas.health import ApiInfo
from app.services.model_service import get_model_service

APP_NAME = "AgroVision AI API"
APP_VERSION = "1.0.0"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_storage()
    get_model_service().load()
    yield


def create_app() -> FastAPI:
    init_storage()
    application = FastAPI(
        title=APP_NAME,
        version=APP_VERSION,
        description=(
            "Backend klasifikasi 102 hama tanaman (IP102) menggunakan "
            "EfficientNet-B0 dan MobileNetV2."
        ),
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
        lifespan=lifespan,
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_origin_regex=CORS_ORIGIN_REGEX,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.mount("/media", StaticFiles(directory=str(UPLOADS_DIR)), name="media")
    application.include_router(api_router)

    @application.get("/", response_model=ApiInfo, tags=["root"])
    def root() -> dict:
        return {
            "name": APP_NAME,
            "version": APP_VERSION,
        }

    return application


app = create_app()
