"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowClockwise,
  ArrowRight,
  ChartLineUp,
  WarningCircle,
} from "@phosphor-icons/react";

import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { api, ApiError } from "@/lib/api";
import {
  formatMs,
  formatNumber,
  percent,
} from "@/lib/format";
import type { AnalyticsSummaryResponse, ScanStatus } from "@/lib/types";

const STATUS_KEYS: ScanStatus[] = [
  "verified",
  "expert_check",
  "disagreement",
];

const STATUS_BAR: Record<ScanStatus, string> = {
  verified: "bg-brand",
  expert_check: "bg-harvest",
  disagreement: "bg-clay",
};

function CardHeader({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
      {hint ? <p className="mt-0.5 text-[11px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function AnalyticsView({
  onStartScan,
  onOpenCompare,
}: {
  onStartScan: () => void;
  onOpenCompare: () => void;
}) {
  const [data, setData] = useState<AnalyticsSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .analyticsSummary()
      .then((response) => {
        if (active) {
          setData(response);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Gagal memuat analitik.",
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

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  const scans = data?.scans;
  const total = scans?.total_scans ?? 0;
  const statusCounts = scans?.status_counts;
  const maxTopCount = Math.max(
    1,
    ...(scans?.top_classes.map((item) => item.count) ?? [0]),
  );
  const dataset = data?.dataset;

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 p-4 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Analitik
          </h2>
          <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-muted">
            Ringkasan aktivitas scan Anda dan performa model pada test set
            IP102.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            aria-label="Muat ulang analitik"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <ArrowClockwise size={16} className={loading ? "animate-spin" : undefined} />
          </button>
          <button
            type="button"
            onClick={onStartScan}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0"
          >
            Scan baru
            <ArrowRight size={15} weight="bold" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-2xl bg-soft" />
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <div className="h-56 animate-pulse rounded-2xl bg-soft" />
            <div className="h-56 animate-pulse rounded-2xl bg-soft" />
          </div>
        </div>
      ) : null}

      {!loading && error ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-clay-line bg-clay-soft p-5 text-sm text-clay-ink"
        >
          <span className="flex items-start gap-2">
            <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"
          >
            <ArrowClockwise size={14} />
            Coba lagi
          </button>
        </div>
      ) : null}

      {!loading && data && scans && statusCounts && dataset ? (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-[11px] text-muted">Total scan</p>
              <p className="mt-1.5 text-3xl font-semibold tracking-tight">
                {formatNumber(scans.total_scans)}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                {scans.confirmed_count} dikonfirmasi manual
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-[11px] text-muted">Terverifikasi</p>
              <p className="mt-1.5 text-3xl font-semibold tracking-tight">
                {formatNumber(statusCounts.verified)}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                {total ? percent(statusCounts.verified / total, 0) : "0%"} dari
                total scan
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-[11px] text-muted">Perlu cek ahli</p>
              <p className="mt-1.5 text-3xl font-semibold tracking-tight">
                {formatNumber(statusCounts.expert_check)}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                keyakinan di bawah ambang
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-[11px] text-muted">Beda prediksi</p>
              <p className="mt-1.5 text-3xl font-semibold tracking-tight">
                {formatNumber(statusCounts.disagreement)}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                model tidak sepakat
              </p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="rounded-2xl border border-line bg-surface p-4 md:p-5">
              <CardHeader
                title="Distribusi Status Konsensus"
                hint="Berdasarkan hasil prediksi dan konfirmasi manual."
              />
              {total === 0 ? (
                <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper px-4 py-8 text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-brand">
                    <ChartLineUp size={18} />
                  </span>
                  <p className="mt-3 text-sm font-medium">
                    Belum ada scan untuk dianalisis
                  </p>
                  <p className="mt-1 max-w-[36ch] text-xs leading-relaxed text-muted">
                    Mulai scan pertama untuk mengisi distribusi status
                    konsensus.
                  </p>
                  <button
                    type="button"
                    onClick={onStartScan}
                    className="mt-4 inline-flex h-9 items-center rounded-full bg-brand px-4 text-xs font-medium text-white transition-colors hover:bg-brand-strong"
                  >
                    Mulai scan
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {STATUS_KEYS.map((status) => {
                    const count = statusCounts[status];
                    const ratio = total ? count / total : 0;
                    return (
                      <div key={status}>
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={status} />
                          <span className="font-mono text-xs">
                            {count} · {percent(ratio, 0)}
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-soft">
                          <div
                            className={`h-full rounded-full ${STATUS_BAR[status]}`}
                            style={{ width: `${Math.max(ratio * 100, count > 0 ? 2 : 0)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-surface p-4 md:p-5">
              <CardHeader
                title="Kelas Paling Sering Terdeteksi"
                hint="Top 8 kelas dari seluruh scan tersimpan."
              />
              {scans.top_classes.length === 0 ? (
                <p className="mt-5 rounded-2xl border border-dashed border-line bg-paper px-4 py-8 text-center text-xs text-muted">
                  Belum ada cukup data scan. Data akan muncul setelah scan
                  tersimpan.
                </p>
              ) : (
                <ol className="mt-4 space-y-3">
                  {scans.top_classes.map((item, index) => (
                    <li key={`${item.class_id}-${item.name}`}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="truncate">
                          <span className="mr-1.5 font-mono text-[11px] text-muted">
                            {index + 1}.
                          </span>
                          {item.name}
                        </span>
                        <span className="shrink-0 font-mono text-[11px]">
                          {item.count}x
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-soft">
                        <div
                          className="h-full rounded-full bg-brand"
                          style={{
                            width: `${Math.max((item.count / maxTopCount) * 100, 3)}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-surface p-4 md:p-5">
              <CardHeader
                title="Latensi Inferensi"
                hint="Waktu forward pass per gambar."
              />
              <div className="mt-4 space-y-3">
                {data.models.map((model) => {
                  const avgScan = scans.avg_inference_ms[model.key];
                  const value =
                    avgScan ?? model.inference_ms_per_image ?? null;
                  return (
                    <div
                      key={model.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line/80 bg-paper px-3.5 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {model.display_name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {avgScan != null
                            ? "Rata-rata scan Anda"
                            : "Evaluasi test set"}
                          {model.inference_ms_per_image != null
                            ? ` · test set ${formatMs(model.inference_ms_per_image, 2)}`
                            : ""}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-sm">
                        {formatMs(value, 2)}
                      </span>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between gap-3 px-1 text-xs text-muted">
                  <span>Rata-rata total waktu respons scan</span>
                  <span className="font-mono text-ink">
                    {formatMs(scans.avg_total_ms, 0)}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-surface p-4 md:p-5">
              <CardHeader
                title="Dataset & Validasi"
                hint="Ringkasan split IP102 pada eksperimen ini."
              />
              <div className="mt-4 grid grid-cols-3 gap-3">
                {(["train", "val", "test"] as const).map((split) => (
                  <div
                    key={split}
                    className="rounded-xl border border-line/80 bg-paper px-3 py-3"
                  >
                    <p className="font-mono text-[10px] uppercase text-muted">
                      {split}
                    </p>
                    <p className="mt-1 text-lg font-semibold tracking-tight">
                      {formatNumber(dataset.splits[split]?.samples ?? null)}
                    </p>
                    <p className="text-[10px] text-muted">citra</p>
                  </div>
                ))}
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-xs">
                <div>
                  <dt className="text-muted">Total citra</dt>
                  <dd className="mt-0.5 font-mono">
                    {formatNumber(dataset.total_images)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Jumlah kelas</dt>
                  <dd className="mt-0.5 font-mono">{dataset.num_classes}</dd>
                </div>
                <div>
                  <dt className="text-muted">Ukuran input</dt>
                  <dd className="mt-0.5 font-mono">
                    {dataset.image_size ?? "-"} × {dataset.image_size ?? "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Rata-rata per kelas</dt>
                  <dd className="mt-0.5 font-mono">
                    {dataset.mean_images_per_class ?? "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Validasi</dt>
                  <dd className="mt-0.5">
                    <span className="inline-flex rounded-full border border-verified-line bg-verified-soft px-2 py-0.5 font-mono text-[10px] text-verified">
                      {dataset.validation_status === "passed"
                        ? "tervalidasi"
                        : dataset.validation_status ?? "-"}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Perangkat evaluasi</dt>
                  <dd className="mt-0.5 font-mono text-[11px]">
                    {dataset.device ?? "-"}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">
                  Performa Model
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Hasil evaluasi test set untuk kedua arsitektur.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
              >
                Buka perbandingan
                <ArrowRight size={13} weight="bold" />
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {data.models.map((model) => (
                <div
                  key={model.key}
                  className="rounded-2xl border border-line bg-surface p-4 md:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold tracking-tight">
                      {model.display_name}
                    </h4>
                    <span className="font-mono text-[10px] text-muted">
                      {model.key === "efficientnet_b0"
                        ? "Mode Presisi"
                        : "Mode Cepat"}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <p className="text-[10px] text-muted">Akurasi</p>
                      <p className="mt-0.5 font-mono text-sm">
                        {percent(model.accuracy)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted">F1 Macro</p>
                      <p className="mt-0.5 font-mono text-sm">
                        {percent(model.f1_macro)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted">Inferensi</p>
                      <p className="mt-0.5 font-mono text-sm">
                        {formatMs(model.inference_ms_per_image, 2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted">Ukuran</p>
                      <p className="mt-0.5 font-mono text-sm">
                        {model.model_size_mb != null
                          ? `${model.model_size_mb.toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`
                          : "-"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
