from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, Query

from app.core.config import STATUS_ORDER
from app.schemas.scan import ConfirmRequest, ScanDetail, ScanListResponse
from app.services import scan_service

router = APIRouter(prefix="/scans", tags=["scans"])


@router.get("", response_model=ScanListResponse)
def list_scans(
    status: Annotated[
        str | None, Query(description="verified | expert_check | disagreement")
    ] = None,
    search: Annotated[str | None, Query(max_length=100)] = None,
    limit: Annotated[int, Query(ge=1, le=200)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> dict:
    if status and status not in STATUS_ORDER:
        raise HTTPException(
            status_code=400,
            detail=f"Status tidak valid. Pilihan: {list(STATUS_ORDER)}",
        )
    return scan_service.list_scans(
        status=status, search=search, limit=limit, offset=offset
    )


@router.get("/{scan_id}", response_model=ScanDetail)
def get_scan(scan_id: Annotated[str, Path(min_length=1, max_length=64)]) -> dict:
    result = scan_service.get_scan(scan_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Scan tidak ditemukan.")
    return result


@router.post("/{scan_id}/confirm", response_model=ScanDetail)
def confirm_scan(
    scan_id: Annotated[str, Path(min_length=1, max_length=64)],
    payload: ConfirmRequest,
) -> dict:
    try:
        result = scan_service.confirm_scan(scan_id, payload.class_id, payload.note)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if result is None:
        raise HTTPException(status_code=404, detail="Scan tidak ditemukan.")
    return result
