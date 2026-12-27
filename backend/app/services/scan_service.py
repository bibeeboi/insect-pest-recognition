from __future__ import annotations

import json
from datetime import datetime, timezone

from app.core.config import MODEL_ORDER, STATUS_LABELS, STATUS_ORDER
from app.core.database import get_connection
from app.services.catalog_service import get_classes_by_id
from app.services.guidance_service import build_guidance


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _search_text(results: dict, consensus: dict) -> str:
    names: set[str] = set()
    top = consensus.get("top_class")
    if top:
        names.add(top["name"])
    for result in results.values():
        for prediction in result.get("predictions", []):
            names.add(prediction["name"])
    return " ".join(sorted(names)).lower()


def _confirmed_from_row(row) -> dict | None:
    if row["confirmed_class_id"] is None:
        return None
    return {
        "class_id": row["confirmed_class_id"],
        "name": row["confirmed_class_name"],
        "confirmed_at": row["confirmed_at"],
        "note": row["note"],
    }


def create_scan(
    *,
    scan_id: str,
    created_at: str,
    image: dict,
    mode: str,
    results: dict,
    consensus: dict,
    guidance: dict,
    total_ms: float,
    original_filename: str | None,
) -> dict:
    top = consensus["top_class"]
    max_confidence = max(
        result["predictions"][0]["probability"] for result in results.values()
    )
    payload = {
        "id": scan_id,
        "created_at": created_at,
        "image": image,
        "mode": mode,
        "results": results,
        "consensus": consensus,
        "guidance": guidance,
        "total_ms": round(total_ms, 2),
        "confirmed": None,
    }


    columns = (
        "id, created_at, image_url, image_filename, image_width, image_height, "
        "image_size_bytes, original_filename, model_mode, status, system_status, "
        "top_class_id, top_class_name, top_probability, agreed, max_confidence, "
        "total_ms, search_text, payload_json"
    )
    placeholders = ", ".join(["?"] * 19)
    values = (
        scan_id,
        created_at,
        image["url"],
        image.get("stored_filename"),
        image.get("width"),
        image.get("height"),
        image.get("size_bytes"),
        original_filename,
        mode,
        consensus["status"],
        consensus["status"],
        top["class_id"],
        top["name"],
        top["probability"],
        int(bool(consensus["agreed"])),
        max_confidence,
        round(total_ms, 2),
        _search_text(results, consensus),
        json.dumps(payload),
    )
    with get_connection() as connection:
        connection.execute(
            f"INSERT INTO scans ({columns}) VALUES ({placeholders})", values
        )
    return get_scan(scan_id)


def get_scan(scan_id: str) -> dict | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM scans WHERE id = ?", (scan_id,)
        ).fetchone()
    if row is None:
        return None
    payload = json.loads(row["payload_json"])
    confirmed = _confirmed_from_row(row)
    if confirmed is not None:
        payload["confirmed"] = confirmed
    payload.update(
        {
            "id": row["id"],
            "created_at": row["created_at"],
            "status": row["status"],
            "status_label": STATUS_LABELS.get(row["status"], row["status"]),
            "system_status": row["system_status"],
            "system_status_label": STATUS_LABELS.get(
                row["system_status"], row["system_status"]
            ),
        }
    )
    return payload


def _row_to_summary(row) -> dict:
    payload = json.loads(row["payload_json"])
    models = []
    for key, result in payload.get("results", {}).items():
        top1 = result.get("top1") or (result.get("predictions") or [None])[0]
        models.append(
            {
                "model_key": key,
                "display_name": result.get("display_name"),
                "top_class": top1,
                "inference_ms": result.get("inference_ms"),
                "heatmap_url": result.get("heatmap_url"),
            }
        )
    return {
        "id": row["id"],
        "created_at": row["created_at"],
        "image_url": row["image_url"],
        "model_mode": row["model_mode"],
        "status": row["status"],
        "status_label": STATUS_LABELS.get(row["status"], row["status"]),
        "system_status": row["system_status"],
        "top_class": {
            "class_id": row["top_class_id"],
            "name": row["top_class_name"],
            "probability": row["top_probability"],
        },
        "agreed": bool(row["agreed"]),
        "max_confidence": row["max_confidence"],
        "total_ms": row["total_ms"],
        "confirmed": _confirmed_from_row(row),
        "models": models,
    }


def list_scans(
    status: str | None = None,
    search: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> dict:
    where: list[str] = []
    params: list[object] = []
    if status:
        where.append("status = ?")
        params.append(status)
    if search and search.strip():
        where.append("LOWER(search_text) LIKE ?")
        params.append(f"%{search.strip().lower()}%")
    clause = f" WHERE {' AND '.join(where)}" if where else ""
    with get_connection() as connection:
        status_rows = connection.execute(
            "SELECT status, COUNT(*) AS count FROM scans GROUP BY status"
        ).fetchall()
        total_filtered = connection.execute(
            f"SELECT COUNT(*) AS count FROM scans{clause}", params
        ).fetchone()["count"]
        rows = connection.execute(
            f"SELECT * FROM scans{clause} "
            "ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?",
            [*params, limit, offset],
        ).fetchall()
    counts = {key: 0 for key in STATUS_ORDER}
    for row in status_rows:
        if row["status"] in counts:
            counts[row["status"]] = row["count"]
    return {
        "items": [_row_to_summary(row) for row in rows],
        "total": total_filtered,
        "counts": {"all": sum(counts.values()), **counts},
    }


def confirm_scan(
    scan_id: str, class_id: int | None, note: str | None
) -> dict | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM scans WHERE id = ?", (scan_id,)
        ).fetchone()
    if row is None:
        return None
    target_id = int(class_id) if class_id is not None else row["top_class_id"]
    if target_id is None:
        raise ValueError("Scan tidak memiliki kelas prediksi untuk dikonfirmasi.")
    pest_class = get_classes_by_id().get(int(target_id))
    if pest_class is None:
        raise ValueError(f"Kelas dengan id {target_id} tidak ditemukan.")
    now = utc_now()
    clean_note = note.strip() if note and note.strip() else None
    payload = json.loads(row["payload_json"])
    payload["guidance"] = build_guidance(pest_class.name)
    payload["confirmed"] = {
        "class_id": pest_class.class_id,
        "name": pest_class.name,
        "confirmed_at": now,
        "note": clean_note,
    }
    with get_connection() as connection:
        connection.execute(
            "UPDATE scans SET status = 'verified', confirmed_class_id = ?, "
            "confirmed_class_name = ?, confirmed_at = ?, note = ?, "
            "payload_json = ? WHERE id = ?",
            (pest_class.class_id, pest_class.name, now, clean_note,
             json.dumps(payload), scan_id),
        )
    return get_scan(scan_id)


def get_scan_stats() -> dict:
    with get_connection() as connection:
        total = connection.execute(
            "SELECT COUNT(*) AS count FROM scans"
        ).fetchone()["count"]
        status_rows = connection.execute(
            "SELECT status, COUNT(*) AS count FROM scans GROUP BY status"
        ).fetchall()
        confirmed = connection.execute(
            "SELECT COUNT(*) AS count FROM scans "
            "WHERE confirmed_class_id IS NOT NULL"
        ).fetchone()["count"]
        top_rows = connection.execute(
            "SELECT COALESCE(confirmed_class_id, top_class_id) AS class_id, "
            "COALESCE(confirmed_class_name, top_class_name) AS name, "
            "COUNT(*) AS count FROM scans "
            "WHERE COALESCE(confirmed_class_id, top_class_id) IS NOT NULL "
            "GROUP BY class_id, name ORDER BY count DESC, name ASC LIMIT 8"
        ).fetchall()
        payload_rows = connection.execute(
            "SELECT payload_json FROM scans"
        ).fetchall()
    status_counts = {key: 0 for key in STATUS_ORDER}
    for row in status_rows:
        if row["status"] in status_counts:
            status_counts[row["status"]] = row["count"]
    timings: dict[str, list[float]] = {key: [] for key in MODEL_ORDER}
    total_values: list[float] = []
    for row in payload_rows:
        try:
            payload = json.loads(row["payload_json"])
        except json.JSONDecodeError:
            continue
        total_value = payload.get("total_ms")
        if isinstance(total_value, (int, float)):
            total_values.append(float(total_value))
        for key, result in payload.get("results", {}).items():
            value = result.get("inference_ms")
            if key in timings and isinstance(value, (int, float)):
                timings[key].append(float(value))
    avg_inference = {
        key: round(sum(values) / len(values), 2) if values else None
        for key, values in timings.items()
    }
    return {
        "total_scans": total,
        "status_counts": {"all": total, **status_counts},
        "confirmed_count": confirmed,
        "top_classes": [
            {
                "class_id": row["class_id"],
                "name": row["name"],
                "count": row["count"],
            }
            for row in top_rows
        ],
        "avg_inference_ms": avg_inference,
        "avg_total_ms": round(sum(total_values) / len(total_values), 2)
        if total_values
        else None,
        "model_uses": {key: len(values) for key, values in timings.items()},
    }
