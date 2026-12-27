"use client";

import { useState } from "react";
import {
  CheckCircle,
  Target,
  WarningCircle,
} from "@phosphor-icons/react";

import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { MODE_LABEL } from "@/lib/constants";
import { formatDateTime, formatMs, percent } from "@/lib/format";
import type {
  ModelKey,
  PredictionItem,
  ScanDetail,
  ScanStatus,
} from "@/lib/types";

const MODEL_ORDER: ModelKey[] = ["efficientnet_b0", "mobilenet_v2"];

const MODEL_ROLE: Record<ModelKey, string> = {
  efficientnet_b0: "Mode Presisi",
  mobilenet_v2: "Mode Cepat",
};

const CONSENSUS_STYLE: Record<ScanStatus, string> = {
  verified: "border-verified-line bg-verified-soft/70",
  expert_check: "border-expert-line bg-expert-soft/70",
  disagreement: "border-clay-line bg-clay-soft/70",
};

function PredictionRow({
  rank,
  item,
}: {
  rank: number;
  item: PredictionItem;
}) {
  const width = Math.min(100, Math.max(1.5, item.probability * 100));
  return (
    <li>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span
          className={
            rank === 0
              ? "truncate font-medium text-ink"
              : "truncate text-muted"
          }
        >
          {rank + 1}. {item.name}
        </span>
        <span className="shrink-0 font-mono text-[11px] text-ink">
          {percent(item.probability)}
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-soft">
        <div
          className={`h-full rounded-full ${
            rank === 0 ? "bg-brand" : "bg-muted/40"
          }`}
          style={{ width: `${width}%` }}
        />
      </div>
    </li>
  );
}

function PanelSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-24 animate-pulse rounded-2xl bg-soft" />
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="space-y-3 rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-28 animate-pulse rounded-full bg-soft" />
            <div className="h-5 w-14 animate-pulse rounded-full bg-soft" />
          </div>
          {Array.from({ length: 3 }).map((__, row) => (
            <div key={row} className="space-y-1.5">
              <div className="h-2.5 w-3/4 animate-pulse rounded-full bg-soft" />
              <div className="h-1.5 w-full animate-pulse rounded-full bg-soft" />
            </div>
          ))}
        </div>
      ))}
      <div className="h-32 animate-pulse rounded-2xl bg-soft" />
    </div>
  );
}

export function PredictionPanel({
  scan,
  analyzing,
  loadingScan,
  onConfirm,
}: {
  scan: ScanDetail | null;
  analyzing: boolean;
  loadingScan: boolean;
  onConfirm: (classId: number | null, note: string | null) => Promise<void>;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <section className="flex min-h-0 flex-col" aria-label="Hasil prediksi">
      <div className="border-b border-line px-4 py-4 lg:px-5">
        <h2 className="text-sm font-semibold tracking-tight">Hasil Prediksi</h2>
        <p className="mt-0.5 text-[11px] text-muted">
          {scan
            ? `${formatDateTime(scan.created_at)} · ${MODE_LABEL[scan.mode]}`
            : "Konsensus, top-5, dan saran penanganan"}
        </p>
      </div>

      <div className="flex-1 space-y-3 p-4 lg:p-5">
        {analyzing || loadingScan ? <PanelSkeleton /> : null}

        {!analyzing && !loadingScan && !scan ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper px-4 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand">
              <Target size={20} />
            </span>
            <p className="mt-3 text-sm font-medium">Belum ada hasil</p>
            <p className="mt-1 max-w-[30ch] text-xs leading-relaxed text-muted">
              Pilih riwayat scan atau unggah foto baru untuk melihat prediksi
              model, status konsensus, dan saran penanganan.
            </p>
          </div>
        ) : null}

        {!analyzing && !loadingScan && scan ? (
          <>
            <div
              className={`rounded-2xl border p-4 ${
                CONSENSUS_STYLE[scan.status] ?? CONSENSUS_STYLE.expert_check
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge
                  status={scan.status}
                  label={scan.status_label}
                  size="md"
                />
                <span className="font-mono text-sm font-medium">
                  {percent(scan.consensus.confidence)}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink/80">
                {scan.consensus.message}
              </p>
              <p className="mt-2 font-mono text-[10px] text-muted">
                Ambang batas {percent(scan.consensus.threshold, 0)} ·{" "}
                {scan.consensus.agreed ? "Model sepakat" : "Model berbeda"}
              </p>

              {scan.confirmed ? (
                <div className="mt-3 rounded-xl border border-verified-line bg-surface/80 p-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle
                      size={16}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-verified"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink">
                        Dikonfirmasi: {scan.confirmed.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatDateTime(scan.confirmed.confirmed_at)}
                        {scan.system_status !== scan.status
                          ? ` · Status sistem awal: ${scan.system_status_label}`
                          : ""}
                      </p>
                      {scan.confirmed.note ? (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-ink/80">
                          &ldquo;{scan.confirmed.note}&rdquo;
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {MODEL_ORDER.map((key) => {
              const result = scan.results[key];
              if (!result) {
                return null;
              }
              return (
                <div
                  key={key}
                  className="rounded-2xl border border-line bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold tracking-tight">
                        {result.display_name}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {MODEL_ROLE[key]}
                      </p>
                    </div>
                    <span className="rounded-full bg-soft px-2 py-1 font-mono text-[10px] text-muted">
                      {formatMs(result.inference_ms, 1)}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {result.predictions.map((item, index) => (
                      <PredictionRow
                        key={`${item.class_id}-${index}`}
                        rank={index}
                        item={item}
                      />
                    ))}
                  </ul>
                </div>
              );
            })}

            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-tight">
                  Saran Penanganan
                </h3>
                <span className="rounded-full bg-soft px-2 py-1 text-[10px] font-medium text-muted">
                  {scan.guidance.category}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {scan.guidance.summary}
              </p>
              <ol className="mt-3 space-y-2.5">
                {scan.guidance.steps.map((step, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand font-mono text-[10px] text-white">
                      {index + 1}
                    </span>
                    <span className="text-xs leading-relaxed text-ink/90">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
                {scan.guidance.disclaimer}
              </p>
            </div>

            {scan.id !== "live" ? (
              <div>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0"
                >
                  <CheckCircle size={17} weight="fill" />
                  {scan.confirmed
                    ? "Ubah Konfirmasi Label"
                    : "Konfirmasi Label"}
                </button>
                <p className="mt-2 text-center text-[11px] text-muted">
                  Konfirmasi manual menandai scan sebagai terverifikasi.
                </p>
              </div>
            ) : (
              <p className="flex items-start gap-2 rounded-xl border border-line bg-paper px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                <WarningCircle size={14} className="mt-0.5 shrink-0" />
                Aktifkan simpan riwayat otomatis di Pengaturan untuk
                mengonfirmasi label scan.
              </p>
            )}

            {confirmOpen && scan.id !== "live" ? (
              <ConfirmDialog
                initialClassId={
                  scan.confirmed?.class_id ??
                  scan.consensus.top_class.class_id
                }
                initialNote={scan.confirmed?.note ?? ""}
                onClose={() => setConfirmOpen(false)}
                onConfirm={onConfirm}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}
