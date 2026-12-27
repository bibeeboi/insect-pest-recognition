from __future__ import annotations

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager

from app.core.config import DATA_DIR, DB_PATH, UPLOADS_DIR

SCHEMA = """
CREATE TABLE IF NOT EXISTS scans (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    image_url TEXT NOT NULL,
    image_filename TEXT,
    image_width INTEGER,
    image_height INTEGER,
    image_size_bytes INTEGER,
    original_filename TEXT,
    model_mode TEXT NOT NULL,
    status TEXT NOT NULL,
    system_status TEXT NOT NULL,
    top_class_id INTEGER,
    top_class_name TEXT,
    top_probability REAL,
    agreed INTEGER NOT NULL DEFAULT 0,
    max_confidence REAL,
    total_ms REAL,
    search_text TEXT NOT NULL DEFAULT '',
    confirmed_class_id INTEGER,
    confirmed_class_name TEXT,
    confirmed_at TEXT,
    note TEXT,
    payload_json TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scans_status ON scans(status);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
"""


def init_storage() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    with get_connection() as connection:
        connection.executescript(SCHEMA)


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    connection = sqlite3.connect(DB_PATH, timeout=30)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA journal_mode=WAL")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()
