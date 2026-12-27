from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, Query
from fastapi.responses import FileResponse

from app.schemas.catalog import ClassDetail, ClassListResponse
from app.services import catalog_service

router = APIRouter(prefix="/classes", tags=["catalog"])


@router.get("", response_model=ClassListResponse)
def list_classes(
    search: Annotated[str | None, Query(max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=200)] = 102,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> dict:
    items, total = catalog_service.list_classes(search, limit, offset)
    return {
        "items": items,
        "total": total,
        "total_classes": len(catalog_service.get_classes()),
    }


@router.get("/{class_id}/sample")
def class_sample(class_id: Annotated[int, Path(ge=1, le=102)]) -> FileResponse:
    path = catalog_service.get_sample_image(class_id)
    if path is None:
        raise HTTPException(
            status_code=404,
            detail="Sample image tidak tersedia untuk kelas ini.",
        )
    return FileResponse(path, media_type="image/jpeg")


@router.get("/{class_id}", response_model=ClassDetail)
def class_detail(class_id: Annotated[int, Path(ge=1, le=102)]) -> dict:
    detail = catalog_service.get_class_detail(class_id)
    if detail is None:
        raise HTTPException(status_code=404, detail="Kelas tidak ditemukan.")
    return detail
