from __future__ import annotations

import io
import time
from datetime import datetime, timezone
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from app.core.config import MAX_UPLOAD_BYTES, MODEL_ORDER, UPLOADS_DIR, VALID_MODES
from app.schemas.prediction import PredictResponse
from app.services import scan_service, settings_service
from app.services.guidance_service import build_guidance
from app.services.model_service import (
    ModelUnavailableError,
    compute_consensus,
    get_model_service,
)

router = APIRouter(tags=["prediction"])


@router.post("/predict", response_model=PredictResponse)
def predict_image(
    file: Annotated[UploadFile, File(description="Gambar hama (JPG/PNG/WEBP)")],
    model: Annotated[
        str | None, Form(description="efficientnet_b0 | mobilenet_v2 | both")
    ] = None,
    top_k: Annotated[int | None, Form(ge=1, le=10)] = None,
    explain: Annotated[bool | None, Form(description="Buat heatmap Grad-CAM")] = None,
) -> dict:
    started = time.perf_counter()
    settings = settings_service.get_settings()
    mode = model or settings["default_mode"]
    if mode not in VALID_MODES:
        raise HTTPException(
            status_code=400,
            detail=f"Mode tidak valid. Pilihan: {sorted(VALID_MODES)}",
        )
    effective_top_k = int(top_k if top_k is not None else settings["top_k"])
    effective_explain = bool(
        explain if explain is not None else settings["show_heatmap"]
    )

    raw = file.file.read(MAX_UPLOAD_BYTES + 1)
    if not raw:
        raise HTTPException(status_code=400, detail="File gambar kosong.")
    if len(raw) > MAX_UPLOAD_BYTES:
        limit_mb = MAX_UPLOAD_BYTES // (1024 * 1024)
        raise HTTPException(
            status_code=413,
            detail=f"Ukuran gambar melebihi batas {limit_mb} MB.",
        )

    try:
        image = Image.open(io.BytesIO(raw))
        image.load()
        width, height = image.size
        rgb_image = image.convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(
            status_code=400,
            detail="File yang diunggah bukan gambar yang valid.",
        ) from exc

    service = get_model_service()
    model_keys = list(MODEL_ORDER) if mode == "both" else [mode]
    missing = [key for key in model_keys if not service.is_ready(key)]
    if missing:
        detail = "; ".join(service.unavailable_reason(key) for key in missing)
        raise HTTPException(
            status_code=503, detail=f"Model tidak tersedia: {detail}"
        )

    stored_filename = f"{uuid4().hex}.jpg"
    destination = UPLOADS_DIR / stored_filename
    destination.parent.mkdir(parents=True, exist_ok=True)
    rgb_image.save(destination, format="JPEG", quality=92)

    try:
        results = service.predict_many(
            rgb_image,
            model_keys,
            top_k=effective_top_k,
            explain=effective_explain,
        )
    except ModelUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    consensus = compute_consensus(
        results, mode, float(settings["confidence_threshold"])
    )
    guidance = build_guidance(consensus["top_class"]["name"])
    total_ms = (time.perf_counter() - started) * 1000

    image_payload = {
        "url": f"/media/{stored_filename}",
        "stored_filename": stored_filename,
        "filename": file.filename,
        "width": width,
        "height": height,
        "size_bytes": len(raw),
    }

    saved = bool(settings["auto_save_history"])
    scan_id: str | None = None
    created_at: str | None = None
    if saved:
        scan_id = uuid4().hex
        created_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
        scan_service.create_scan(
            scan_id=scan_id,
            created_at=created_at,
            image=image_payload,
            mode=mode,
            results=results,
            consensus=consensus,
            guidance=guidance,
            total_ms=total_ms,
            original_filename=file.filename,
        )

    return {
        "scan_id": scan_id,
        "created_at": created_at,
        "saved": saved,
        "mode": mode,
        "total_ms": round(total_ms, 2),
        "image": image_payload,
        "results": results,
        "consensus": consensus,
        "guidance": guidance,
    }
