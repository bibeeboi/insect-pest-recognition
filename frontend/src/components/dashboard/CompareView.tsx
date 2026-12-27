"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowClockwise,
  ArrowRight,
  SlidersHorizontal,
  WarningCircle,
} from "@phosphor-icons/react";

import { LineChart } from "@/components/dashboard/LineChart";
import { api, ApiError, mediaUrl } from "@/lib/api";
import {
  formatMs,
  formatNumber,
  formatSeconds,
  percent,
} from "@/lib/format";
import type { ModelComparisonItem, ModelComparisonResponse } from "@/lib/types";

function protocolValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  if (typeof value === "boolean") {
    return value ? "Ya" : "Tidak";
  }
  return String(value);
}

function ModelOverviewCard({ model }: { model: ModelComparisonItem }) {
  const isPresisi = model.key === "efficientnet_b0";
  const formatMb = (value: number | null) =>
    value === null
      ? "-"
      : `${value.toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;

  return (
    <article className="rounded-3xl border border-line bg-surface p-5 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] text-brand">
            {isPresisi ? "Mode Presisi" : "Mode Cepat"}
          </p>
          <h3 className="mt-1 text-xl font-semibold tracking-tight">
            {model.display_name}
          </h3>
        </div>
        <span className="rounded-full bg-soft px-2.5 py-1 font-mono text-[10px] text-muted">
          {model.key}
        </span>
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="text-4xl font-semibold tracking-tight">
          {percent(model.accuracy)}
        </span>
        <span className="text-xs text-muted">akurasi test set</span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-[11px] text-muted">F1 Macro</dt>
          <dd className="mt-0.5 font-mono text-[13px]">{percent(model.f1_macro)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Presisi Macro</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {percent(model.precision_macro)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Recall Macro</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {percent(model.recall_macro)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Inferensi</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {formatMs(model.inference_ms_per_image, 2)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Ukuran model</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {formatMb(model.model_size_mb)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Parameter</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {formatNumber(model.parameter_count)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Durasi training</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {formatSeconds(model.training_duration_sec)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Epoch terbaik</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {model.best_epoch ?? "-"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">Val accuracy</dt>
          <dd className="mt-0.5 font-mono text-[13px]">
            {percent(model.best_val_acc)}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export function CompareView({ onTryCompare }: { onTryCompare: () => void }) {
  const [data, setData] = useState<ModelComparisonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.modelComparison());
    } catch (caught: unknown) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Gagal memuat perbandingan model.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const efficientnet = data?.models.find(
    (model) => model.key === "efficientnet_b0",
  );
  const mobilenet = data?.models.find(
    (model) => model.key === "mobilenet_v2",
  );

  const accuracyGap =
    efficientnet?.accuracy != null && mobilenet?.accuracy != null
      ? (efficientnet.accuracy - mobilenet.accuracy) * 100
      : null;
  const weightSaving =
    efficientnet?.model_size_mb && mobilenet?.model_size_mb
      ? (1 - mobilenet.model_size_mb / efficientnet.model_size_mb) * 100
      : null;
  const latencyGap =
    efficientnet?.inference_ms_per_image != null &&
    mobilenet?.inference_ms_per_image != null
      ? efficientnet.inference_ms_per_image -
        mobilenet.inference_ms_per_image
      : null;

  const historySeries = (metric: "train_acc" | "val_acc" | "train_loss" | "val_loss") => [
    {
      name: "EfficientNet-B0",
      color: "#1f5c43",
      points:
        efficientnet?.history.map((point) => ({
          x: point.epoch,
          y: point[metric],
        })) ?? [],
    },
    {
      name: "MobileNetV2",
      color: "#e2a63d",
      dashed: true,
      points:
        mobilenet?.history.map((point) => ({
          x: point.epoch,
          y: point[metric],
        })) ?? [],
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 p-4 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Bandingkan Model
          </h2>
          <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-muted">
            Evaluasi pada test set IP102 dengan 102 kelas dan protokol yang
            sama. Semua angka dibaca langsung dari artefak eksperimen.
          </p>
        </div>
        <button
          type="button"
          onClick={onTryCompare}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0"
        >
          Uji dengan gambar
          <ArrowRight size={15} weight="bold" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-72 animate-pulse rounded-3xl bg-soft" />
            <div className="h-72 animate-pulse rounded-3xl bg-soft" />
          </div>
          <div className="h-16 animate-pulse rounded-2xl bg-soft" />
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
            onClick={load}
            className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"
          >
            <ArrowClockwise size={14} />
            Coba lagi
          </button>
        </div>
      ) : null}

      {!loading && data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {data.models.map((model) => (
              <ModelOverviewCard key={model.key} model={model} />
            ))}
          </div>

          <div className="rounded-2xl border border-line bg-soft/70 p-4 md:p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <SlidersHorizontal size={15} />
              Ringkasan selisih
            </div>
            <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {accuracyGap !== null ? (
                <p>
                  <span className="font-medium">Akurasi:</span>{" "}
                  {accuracyGap >= 0
                    ? `EfficientNet-B0 unggul ${accuracyGap.toLocaleString("id-ID", { maximumFractionDigits: 2 })} poin`
                    : `MobileNetV2 unggul ${Math.abs(accuracyGap).toLocaleString("id-ID", { maximumFractionDigits: 2 })} poin`}
                </p>
              ) : null}
              {weightSaving !== null ? (
                <p>
                  <span className="font-medium">Ukuran:</span> MobileNetV2{" "}
                  {weightSaving.toLocaleString("id-ID", {
                    maximumFractionDigits: 0,
                  })}
                  % lebih ringan
                </p>
              ) : null}
              {latencyGap !== null ? (
                <p>
                  <span className="font-medium">Latensi:</span> selisih{" "}
                  {formatMs(Math.abs(latencyGap), 2)} per gambar
                </p>
              ) : null}
            </div>
          </div>

          {efficientnet && mobilenet ? (
            <section className="space-y-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">
                  Kurva Training
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Akurasi dan loss per epoch untuk kedua model.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <LineChart
                  title="Accuracy validasi"
                  series={historySeries("val_acc")}
                  valueFormatter={(value) =>
                    `${(value * 100).toFixed(0)}%`
                  }
                />
                <LineChart
                  title="Accuracy training"
                  series={historySeries("train_acc")}
                  valueFormatter={(value) =>
                    `${(value * 100).toFixed(0)}%`
                  }
                />
                <LineChart
                  title="Loss validasi"
                  series={historySeries("val_loss")}
                  valueFormatter={(value) => value.toFixed(1)}
                />
                <LineChart
                  title="Loss training"
                  series={historySeries("train_loss")}
                  valueFormatter={(value) => value.toFixed(1)}
                />
              </div>
            </section>
          ) : null}

          <section className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                Confusion Matrix
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                Evaluasi test set untuk 102 kelas dengan urutan kelas yang
                sama.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {data.models.map((model) => {
                const src = mediaUrl(model.confusion_matrix_url);
                return (
                  <figure
                    key={model.key}
                    className="rounded-3xl border border-line bg-surface p-4"
                  >
                    <figcaption className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">
                        {model.display_name}
                      </span>
                      {src ? (
                        <a
                          href={src}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-muted underline-offset-2 hover:underline"
                        >
                          Buka gambar
                        </a>
                      ) : null}
                    </figcaption>
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={src}
                        alt={`Confusion matrix ${model.display_name}`}
                        loading="lazy"
                        className="h-auto w-full rounded-xl border border-line bg-surface"
                      />
                    ) : null}
                  </figure>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                Selisih F1 per Kelas Terbesar
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                Delapan kelas dengan perbedaan skor F1 paling menonjol antara
                kedua model.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.per_class_gaps.map((gap) => {
                const diffPoints = gap.difference * 100;
                return (
                  <div
                    key={gap.class_id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        <span className="mr-1.5 font-mono text-[11px] text-muted">
                          #{String(gap.class_id).padStart(3, "0")}
                        </span>
                        {gap.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        Ef {percent(gap.efficientnet_f1)} · Mob{" "}
                        {percent(gap.mobilenet_f1)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-soft px-2 py-1 font-mono text-[11px] text-ink">
                      {diffPoints >= 0 ? "+" : ""}
                      {diffPoints.toLocaleString("id-ID", {
                        maximumFractionDigits: 1,
                      })}{" "}
                      poin
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                Protokol Eksperimen
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                Konfigurasi yang sama untuk kedua model.
              </p>
            </div>
            <dl className="grid gap-x-6 gap-y-4 rounded-3xl border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(data.protocol).map(([key, value]) => (
                <div key={key}>
                  <dt className="text-[11px] text-muted">
                    {key.replaceAll("_", " ")}
                  </dt>
                  <dd className="mt-1 text-sm">
                    {key === "augmentation" && value === false
                      ? "Tidak digunakan"
                      : protocolValue(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      ) : null}
    </div>
  );
}
