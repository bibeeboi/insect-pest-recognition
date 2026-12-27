"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  MagnifyingGlass,
  SpinnerGap,
  WarningCircle,
  X,
} from "@phosphor-icons/react";

import { api, ApiError } from "@/lib/api";
import type { PestClass } from "@/lib/types";

export function ConfirmDialog({
  initialClassId,
  initialNote,
  onClose,
  onConfirm,
}: {
  initialClassId: number | null;
  initialNote?: string | null;
  onClose: () => void;
  onConfirm: (classId: number, note: string | null) => Promise<void>;
}) {
  const [classes, setClasses] = useState<PestClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(
    initialClassId,
  );
  const [note, setNote] = useState(initialNote ?? "");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    api
      .classes()
      .then((response) => {
        if (active) {
          setClasses(response.items);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof ApiError
              ? error.message
              : "Gagal memuat daftar kelas.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, saving]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return classes;
    }
    return classes.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        String(item.class_id) === needle ||
        item.label.toLowerCase().includes(needle),
    );
  }, [classes, query]);

  const handleSave = async () => {
    if (selectedId === null || saving) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const cleanNote = note.trim() ? note.trim() : null;
      await onConfirm(selectedId, cleanNote);
      onClose();
    } catch (error: unknown) {
      setSaveError(
        error instanceof ApiError
          ? error.message
          : "Gagal menyimpan konfirmasi.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-line bg-surface shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2
              id="confirm-dialog-title"
              className="text-base font-semibold tracking-tight"
            >
              Konfirmasi Label
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Pilih label yang benar. Konfirmasi manual menandai scan sebagai
              terverifikasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-soft hover:text-ink disabled:opacity-50"
          >
            <X size={15} weight="bold" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 dashboard-scroll">
          <div className="relative">
            <MagnifyingGlass
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama hama atau nomor kelas..."
              aria-label="Cari kelas hama"
              className="h-10 w-full rounded-xl border border-line bg-paper pl-9 pr-3 text-sm text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none"
            />
          </div>

          <div className="mt-3 max-h-60 overflow-y-auto rounded-2xl border border-line dashboard-scroll">
            {loading ? (
              <div className="space-y-2 p-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-8 animate-pulse rounded-lg bg-soft"
                  />
                ))}
              </div>
            ) : null}

            {loadError ? (
              <div className="p-4 text-center text-xs text-clay-ink">
                <p>{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  className="mt-2 font-medium underline underline-offset-2"
                >
                  Coba lagi
                </button>
              </div>
            ) : null}

            {!loading && !loadError && filtered.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted">
                Tidak ada kelas yang cocok dengan &ldquo;{query}&rdquo;.
              </p>
            ) : null}

            {!loading && !loadError && filtered.length > 0 ? (
              <ul className="divide-y divide-line/70">
                {filtered.map((item) => {
                  const selected = selectedId === item.class_id;
                  const predicted = initialClassId === item.class_id;
                  return (
                    <li key={item.class_id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.class_id)}
                        aria-pressed={selected}
                        className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors ${
                          selected
                            ? "bg-soft"
                            : "hover:bg-paper"
                        }`}
                      >
                        <span className="w-10 shrink-0 font-mono text-[11px] text-muted">
                          {item.label}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-ink">
                          {item.name}
                        </span>
                        {predicted ? (
                          <span className="shrink-0 rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] text-muted">
                            Prediksi
                          </span>
                        ) : null}
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-brand bg-brand text-white"
                              : "border-line bg-surface text-transparent"
                          }`}
                        >
                          <Check size={12} weight="bold" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          <div className="mt-4">
            <label
              htmlFor="confirm-note"
              className="text-xs font-medium text-ink"
            >
              Catatan (opsional)
            </label>
            <textarea
              id="confirm-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Contoh: terkonfirmasi lewat gejala daun di lapangan."
              className="mt-2 w-full resize-none rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-muted/80 focus:border-brand focus:outline-none"
            />
          </div>

          {saveError ? (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-clay-line bg-clay-soft px-3 py-2.5 text-xs text-clay-ink">
              <WarningCircle size={15} weight="fill" className="mt-0.5 shrink-0" />
              <span>{saveError}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="inline-flex h-10 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-soft disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || selectedId === null}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {saving ? (
              <SpinnerGap size={15} className="animate-spin" />
            ) : (
              <Check size={15} weight="bold" />
            )}
            Simpan Konfirmasi
          </button>
        </div>
      </div>
    </div>
  );
}
