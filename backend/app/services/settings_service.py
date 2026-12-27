from __future__ import annotations

import json

from app.core.config import (
    DEFAULT_CONFIDENCE_THRESHOLD,
    DEFAULT_MODE,
    DEFAULT_TOP_K,
)
from app.core.database import get_connection

DEFAULT_SETTINGS: dict[str, object] = {
    "default_mode": DEFAULT_MODE,
    "top_k": DEFAULT_TOP_K,
    "show_heatmap": True,
    "auto_save_history": True,
    "confidence_threshold": DEFAULT_CONFIDENCE_THRESHOLD,
}


def get_settings() -> dict:
    settings = dict(DEFAULT_SETTINGS)
    with get_connection() as connection:
        rows = connection.execute("SELECT key, value FROM settings").fetchall()
    for row in rows:
        key = row["key"]
        if key not in settings:
            continue
        try:
            settings[key] = json.loads(row["value"])
        except json.JSONDecodeError:
            continue
    return settings


def update_settings(values: dict) -> dict:
    with get_connection() as connection:
        for key, value in values.items():
            if key not in DEFAULT_SETTINGS or value is None:
                continue
            connection.execute(
                """
                INSERT INTO settings (key, value) VALUES (?, ?)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value
                """,
                (key, json.dumps(value)),
            )
    return get_settings()
