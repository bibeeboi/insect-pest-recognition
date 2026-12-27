"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowsLeftRight,
  Camera,
  CheckCircle,
  Image as ImageIcon,
  Lightning,
  SpinnerGap,
  Target,
  UploadSimple,
  WarningCircle,
  X,
} from "@phosphor-icons/react";

import { mediaUrl } from "@/lib/api";
import { MODE_LABEL, MAX_UPLOAD_MB } from "@/lib/constants";
import { formatBytes, formatMs } from "@/lib/format";
import type { ModelKey, ModelMode, ScanDetail } from "@/lib/types";

const MODE_OPTIONS: {
  value: ModelMode;
  label: string;
  hint: string;
  Icon: typeof Lightning;
}[] = [
  {
    value: "mobilenet_v2",
    label: "Cepat",
    hint: "MobileNetV2",
    Icon: Lightning,
  },
  {
    value: "efficientnet_b0",
    label: "Presisi",
    hint: "EfficientNet-B0",
    Icon: Target,
  },
  {
    value: "both",
    label: "Dual",
    hint: "Bandingkan model",
    Icon: ArrowsLeftRight,
  },
];

const MODEL_ORDER: ModelKey[] = ["efficientnet_b0", "mobilenet_v2"];

function StatusGlassPill({ status, label }: { status: string; label: string }) {
  const Icon =
    status === "verified"
      ? CheckCircle
      : status === "disagreement"
        ? ArrowsLeftRight
        : WarningCircle;
  return (
    <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white">
      <Icon size={14} weight="fill" />
      {label}
    </span>
  );
}

export function LiveScanView({
  mode,
  onModeChange,
  topK,
  scan,
  pendingPreviewUrl,
  analyzing,
  loadingScan,
  error,
  onAnalyze,
  onReset,
}: {
  mode: ModelMode;
  onModeChange: (mode: ModelMode) => void;
  topK: number;
  scan: ScanDetail | null;
  pendingPreviewUrl: string | null;
  analyzing: boolean;
  loadingScan: boolean;
  error: string | null;
  onAnalyze: (file: File) => void;
  onReset: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);

  useEffect(() => {
    setShowHeatmap(true);
  }, [scan?.id]);

  const pickFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onAnalyze(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    if (analyzing) {
      return;
    }
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onAnalyze(file);
    }
  };

  const heatmapEntries = scan
    ? MODEL_ORDER.map((key) => scan.results[key]).filter(
        (
          item,
        ): item is NonNullable<typeof item> =>
          Boolean(item && item.heatmap_url),
      )
    : [];

  const imageUrl = scan ? mediaUrl(scan.image.url) : null;

  return (
    <section
      onDragOver={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className="flex flex-col gap-4"
      aria-label="Live Scan"
    >
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Live Scan</h2>
          <p className="mt-0.5 text-xs text-muted">
            Unggah foto hama, lalu model akan mengklasifikasikan 102 kelas
            IP102.
          </p>
        </div>

        <div
          className="inline-flex w-fit items-center gap-1 rounded-full border border-line bg-surface p-1"
          role="group"
          aria-label="Pilih mode model"
        >
          {MODE_OPTIONS.map((option) => {
            const active = mode === option.value;
            const Icon = option.Icon;
            return (
              <button
                key={option.value}
                type="button"
                title={`${option.label} · ${option.hint}`}
                aria-pressed={active}
                onClick={() => onModeChange(option.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand text-white"
                    : "text-muted hover:bg-soft hover:text-brand"
                }`}
              >
                <Icon
                  size={14}
                  weight={active ? "fill" : "regular"}
                />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => pickFile(event)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => pickFile(event)}
      />

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-clay-line bg-clay-soft px-4 py-3 text-sm text-clay-ink"
        >
          <WarningCircle size={17} weight="fill" className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {!scan && !analyzing && !loadingScan ? (
        <div
          className={`flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed p-6 text-center transition-colors ${
            dragActive
              ? "border-brand bg-soft"
              : "border-line bg-surface"
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-ink">
            <UploadSimple size={24} weight="bold" />
          </span>
          <h3 className="mt-4 text-base font-semibold tracking-tight">
            Seret foto hama ke sini
          </h3>
          <p className="mt-1.5 max-w-[38ch] text-sm leading-relaxed text-muted">
            atau pilih dari perangkat. JPG, PNG, WEBP hingga {MAX_UPLOAD_MB} MB.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0"
            >
              <UploadSimple size={16} weight="bold" />
              Pilih Gambar
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-soft"
            >
              <Camera size={16} />
              Kamera
            </button>
          </div>
          <p className="mt-5 font-mono text-[11px] text-muted">
            {MODE_LABEL[mode]} · Top-{topK}
          </p>
        </div>
      ) : null}

      {analyzing && pendingPreviewUrl ? (
        <div
          className="relative flex h-[280px] items-center justify-center overflow-hidden rounded-3xl bg-ink sm:h-[360px]"
          aria-busy="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pendingPreviewUrl}
            alt="Pratinjau gambar yang sedang dianalisis"
            className="h-full w-full object-contain opacity-70"
          />
          <div className="scanline pointer-events-none absolute left-0 right-0 h-0.5 bg-accent shadow-[0_0_18px_rgba(198,229,90,0.8)]" />
          <div className="glass-pill absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white">
            <SpinnerGap size={16} className="animate-spin" />
            Menganalisis {MODE_LABEL[mode].toLowerCase()}...
          </div>
          <span className="sr-only" aria-live="polite">
            Sedang menganalisis gambar
          </span>
        </div>
      ) : null}

      {loadingScan && !analyzing ? (
        <div
          className="flex h-[280px] flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-surface sm:h-[360px]"
          aria-busy="true"
        >
          <SpinnerGap size={22} className="animate-spin text-brand" />
          <p className="text-sm text-muted">Memuat hasil scan...</p>
        </div>
      ) : null}

      {scan && !analyzing ? (
        <>
          <div className="relative overflow-hidden rounded-3xl bg-ink ring-1 ring-ink/10">
            <div className="flex h-[280px] items-center justify-center sm:h-[360px] xl:h-[400px]">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt={scan.consensus.top_class.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <ImageIcon size={32} className="text-white/40" />
              )}
            </div>

            <div className="absolute right-3 top-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="glass-pill inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <UploadSimple size={14} weight="bold" />
                Ganti foto
              </button>
              <button
                type="button"
                onClick={onReset}
                aria-label="Tutup hasil scan"
                className="glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
              >
                <X size={15} weight="bold" />
              </button>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-3 pb-3 pt-10">
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white">
                  <ImageIcon size={14} />
                  {scan.image.width && scan.image.height
                    ? `${scan.image.width} × ${scan.image.height}`
                    : "Resolusi -"}
                </span>
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white">
                  <Target size={14} />
                  {MODE_LABEL[scan.mode]}
                </span>
                <StatusGlassPill
                  status={scan.status}
                  label={scan.status_label}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] text-muted">
              Total {formatMs(scan.total_ms, 0)}
              {scan.image.size_bytes
                ? ` · ${formatBytes(scan.image.size_bytes)}`
                : ""}
              {scan.image.filename ? ` · ${scan.image.filename}` : ""}
            </p>
            {heatmapEntries.length > 0 ? (
              <button
                type="button"
                role="switch"
                aria-checked={showHeatmap}
                onClick={() => setShowHeatmap((value) => !value)}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-soft"
              >
                <span
                  className={`relative h-4 w-7 rounded-full transition-colors ${
                    showHeatmap ? "bg-brand" : "bg-line"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-3 w-3 rounded-full bg-surface transition-all ${
                      showHeatmap ? "left-3.5" : "left-0.5"
                    }`}
                  />
                </span>
                Visualisasi area deteksi
              </button>
            ) : (
              <span className="text-[11px] text-muted">
                Heatmap Grad-CAM tidak tersedia untuk scan ini.
              </span>
            )}
          </div>

          {showHeatmap && heatmapEntries.length > 0 ? (
            <div
              className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
                heatmapEntries.length > 1 ? "md:grid-cols-3" : ""
              }`}
            >
              <figure>
                <div className="aspect-square overflow-hidden rounded-2xl bg-ink ring-1 ring-ink/10">
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt="Input asli"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <figcaption className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium">1. Input Asli</span>
                  <span className="font-mono text-[10px] text-muted">
                    {scan.mode === "both" ? "Dual" : MODE_LABEL[scan.mode]}
                  </span>
                </figcaption>
              </figure>

              {heatmapEntries.map((result, index) => {
                const url = mediaUrl(result.heatmap_url);
                return (
                  <figure key={result.model_key}>
                    <div className="aspect-square overflow-hidden rounded-2xl bg-ink ring-1 ring-ink/10">
                      {url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={url}
                          alt={`Heatmap ${result.display_name}`}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <figcaption className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium">
                        {index + 2}. Heatmap {result.display_name}
                      </span>
                      <span className="font-mono text-[10px] text-muted">
                        Grad-CAM
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
