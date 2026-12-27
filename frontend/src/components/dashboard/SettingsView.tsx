"use client";

import { useEffect, useState } from "react";
import {
  ArrowClockwise,
  CheckCircle,
  Cpu,
  SpinnerGap,
  WarningCircle,
} from "@phosphor-icons/react";

import { api, ApiError } from "@/lib/api";
import { percent } from "@/lib/format";
import type { HealthResponse, ModelMode, Settings } from "@/lib/types";

const DEFAULT_SETTINGS: Settings = {
  default_mode: "both",
  top_k: 5,
  show_heatmap: true,
  auto_save_history: true,
  confidence_threshold: 0.6,
};

const MODE_OPTIONS: {
  value: ModelMode;
  label: string;
  hint: string;
}[] = [
  {
    value: "mobilenet_v2",
    label: "Mode Cepat",
    hint: "MobileNetV2, ringan untuk lapangan",
  },
  {
    value: "efficientnet_b0",
    label: "Mode Presisi",
    hint: "EfficientNet-B0, akurasi uji tertinggi",
  },
  {
    value: "both",
    label: "Dual Model",
    hint: "Jalankan dan bandingkan keduanya",
  },
];

function ToggleRow({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-brand" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-sm transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsView({
  settings,
  health,
  onSaved,
  onRefreshHealth,
}: {
  settings: Settings;
  health: HealthResponse | null;
  onSaved: (settings: Settings) => void;
  onRefreshHealth: () => void;
}) {
  const [form, setForm] = useState<Settings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSavedFlash(false);
    try {
      const updated = await api.updateSettings(form);
      onSaved(updated);
      setForm(updated);
      setSavedFlash(true);
      window.setTimeout(() => setSavedFlash(false), 2500);
    } catch (caught: unknown) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Gagal menyimpan pengaturan.",
      );
    } finally {
      setSaving(false);
    }
  };

  const dirty = JSON.stringify(form) !== JSON.stringify(settings);

  return (
    <div className="mx-auto max-w-[1100px] space-y-5 p-4 md:p-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Pengaturan
        </h2>
        <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-muted">
          Atur perilaku default Live Scan dan periksa status model yang
          berjalan di backend.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-5 rounded-3xl border border-line bg-surface p-5 md:p-6">
          <div>
            <h3 className="text-sm font-semibold tracking-tight">
              Mode Default
            </h3>
            <p className="mt-0.5 text-[11px] text-muted">
              Mode yang dipilih otomatis saat membuka Live Scan.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {MODE_OPTIONS.map((option) => {
                const selected = form.default_mode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setForm({ ...form, default_mode: option.value })
                    }
                    className={`rounded-2xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-brand bg-soft"
                        : "border-line bg-paper hover:bg-surface"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          selected ? "border-brand" : "border-line bg-surface"
                        }`}
                      >
                        {selected ? (
                          <span className="h-2 w-2 rounded-full bg-brand" />
                        ) : null}
                      </span>
                      <span className="text-sm font-medium">
                        {option.label}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[11px] leading-relaxed text-muted">
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-line pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="top-k"
                  className="text-sm font-semibold tracking-tight"
                >
                  Jumlah prediksi (Top-K)
                </label>
                <p className="mt-0.5 text-[11px] text-muted">
                  Berapa kelas teratas yang ditampilkan per model.
                </p>
              </div>
              <span className="rounded-full bg-soft px-2.5 py-1 font-mono text-xs">
                Top-{form.top_k}
              </span>
            </div>
            <input
              id="top-k"
              type="range"
              min={1}
              max={10}
              step={1}
              value={form.top_k}
              onChange={(event) =>
                setForm({ ...form, top_k: Number(event.target.value) })
              }
              style={{ accentColor: "#1f5c43" }}
              className="mt-3 w-full"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>1</span>
              <span>10</span>
            </div>
          </div>

          <div className="border-t border-line pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="threshold"
                  className="text-sm font-semibold tracking-tight"
                >
                  Ambang keyakinan konsensus
                </label>
                <p className="mt-0.5 text-[11px] text-muted">
                  Batas untuk status Terverifikasi. Pada mode dual, keyakinan
                  memakai rata-rata saat kedua model sepakat.
                </p>
              </div>
              <span className="rounded-full bg-soft px-2.5 py-1 font-mono text-xs">
                {percent(form.confidence_threshold, 0)}
              </span>
            </div>
            <input
              id="threshold"
              type="range"
              min={0.3}
              max={0.9}
              step={0.05}
              value={form.confidence_threshold}
              onChange={(event) =>
                setForm({
                  ...form,
                  confidence_threshold: Number(event.target.value),
                })
              }
              style={{ accentColor: "#1f5c43" }}
              className="mt-3 w-full"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>30%</span>
              <span>90%</span>
            </div>
          </div>

          <div className="space-y-3 border-t border-line pt-5">
            <ToggleRow
              checked={form.show_heatmap}
              onChange={(value) => setForm({ ...form, show_heatmap: value })}
              label="Heatmap Grad-CAM default"
              description="Buat visualisasi area deteksi untuk setiap scan. Menambah sedikit waktu inferensi."
            />
            <ToggleRow
              checked={form.auto_save_history}
              onChange={(value) =>
                setForm({ ...form, auto_save_history: value })
              }
              label="Simpan riwayat scan otomatis"
              description="Setiap scan disimpan ke SQLite backend. Nonaktifkan bila tidak ingin riwayat dan konfirmasi label."
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-clay-line bg-clay-soft px-3 py-2.5 text-xs text-clay-ink"
            >
              <WarningCircle size={15} weight="fill" className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <div className="min-h-5 text-xs">
              {savedFlash ? (
                <span className="inline-flex items-center gap-1.5 text-verified">
                  <CheckCircle size={15} weight="fill" />
                  Pengaturan tersimpan
                </span>
              ) : dirty ? (
                <span className="text-muted">Ada perubahan belum disimpan.</span>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setForm(DEFAULT_SETTINGS)}
                disabled={saving}
                className="inline-flex h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-soft disabled:opacity-50"
              >
                Kembalikan default
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !dirty}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {saving ? (
                  <SpinnerGap size={15} className="animate-spin" />
                ) : (
                  <CheckCircle size={15} weight="fill" />
                )}
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-3xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold tracking-tight">
                Status Model
              </h3>
              <button
                type="button"
                onClick={onRefreshHealth}
                aria-label="Muat ulang status model"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-soft hover:text-ink"
              >
                <ArrowClockwise size={14} />
              </button>
            </div>

            {!health ? (
              <div className="mt-4 rounded-2xl border border-clay-line bg-clay-soft p-3 text-xs leading-relaxed text-clay-ink">
                Layanan belum dapat dijangkau. Pastikan server sudah berjalan.
                <button
                  type="button"
                  onClick={onRefreshHealth}
                  className="mt-2 block font-medium underline underline-offset-2"
                >
                  Coba lagi
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {health.models.map((model) => (
                  <div
                    key={model.key}
                    className="rounded-2xl border border-line/80 bg-paper p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-medium">
                        <Cpu size={15} />
                        {model.display_name}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                          model.loaded
                            ? "border-verified-line bg-verified-soft text-verified"
                            : "border-clay-line bg-clay-soft text-clay-ink"
                        }`}
                      >
                        {model.loaded ? "Aktif" : "Gagal"}
                      </span>
                    </div>
                    <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[10px] text-muted">
                      <div>
                        <dt>Checkpoint</dt>
                        <dd className="text-ink">
                          {model.checkpoint_size_mb != null
                            ? `${model.checkpoint_size_mb} MB`
                            : "-"}
                        </dd>
                      </div>
                      <div>
                        <dt>Parameter</dt>
                        <dd className="text-ink">
                          {model.parameter_count != null
                            ? model.parameter_count.toLocaleString("id-ID")
                            : "-"}
                        </dd>
                      </div>
                      <div>
                        <dt>Epoch terbaik</dt>
                        <dd className="text-ink">{model.best_epoch ?? "-"}</dd>
                      </div>
                      <div>
                        <dt>Val accuracy</dt>
                        <dd className="text-ink">
                          {percent(model.checkpoint_val_acc)}
                        </dd>
                      </div>
                    </dl>
                    {model.error ? (
                      <p className="mt-2 text-[11px] text-clay-ink">
                        {model.error}
                      </p>
                    ) : null}
                  </div>
                ))}
                <div className="flex flex-wrap gap-2 text-[10px] text-muted">
                  <span className="rounded-full border border-line bg-paper px-2 py-1 font-mono">
                    device: {health.device ?? "-"}
                  </span>
                  <span className="rounded-full border border-line bg-paper px-2 py-1 font-mono">
                    dataset:{" "}
                    {health.dataset_root_available ? "tersedia" : "tidak ada"}
                  </span>
                </div>
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}
