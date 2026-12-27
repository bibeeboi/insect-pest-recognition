"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowClockwise, MagnifyingGlass, Scan } from "@phosphor-icons/react";

import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { mediaUrl } from "@/lib/api";
import { formatDateTime, percent } from "@/lib/format";
import type {
  ScanCounts,
  ScanStatus,
  ScanSummary,
} from "@/lib/types";

const FILTERS: { value: ScanStatus | "all"; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "verified", label: "Terverifikasi" },
  { value: "expert_check", label: "Perlu Cek Ahli" },
  { value: "disagreement", label: "Beda Prediksi" },
];

function Thumbnail({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const url = mediaUrl(src);

  if (!url || failed) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-soft text-muted">
        <Scan size={20} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-xl bg-soft object-cover"
    />
  );
}

export function FeedPanel({
  className = "",
  scans,
  counts,
  total,
  loading,
  error,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  selectedId,
  onSelect,
  onRefresh,
}: {
  className?: string;
  scans: ScanSummary[];
  counts: ScanCounts;
  total: number;
  loading: boolean;
  error: string | null;
  statusFilter: ScanStatus | "all";
  onStatusFilterChange: (value: ScanStatus | "all") => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRefresh: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === "Escape" && document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const countFor = (value: ScanStatus | "all") =>
    value === "all" ? counts.all : counts[value];

  return (
    <section
      className={`flex min-h-0 flex-col bg-surface ${className}`}
      aria-label="Riwayat scan"
    >
      <div className="border-b border-line px-4 pb-4 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-sm font-semibold tracking-tight">
              Riwayat Scan
            </h1>
            <p className="mt-0.5 text-[11px] text-muted">
              {total} scan tercatat
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Muat ulang riwayat"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-soft hover:text-brand"
          >
            <ArrowClockwise
              size={15}
              className={loading ? "animate-spin" : undefined}
            />
          </button>
        </div>

        <div className="relative mt-3">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Cari nama hama..."
            aria-label="Cari nama hama"
            className="h-10 w-full rounded-xl border border-line bg-paper pl-9 pr-12 text-sm text-ink placeholder:text-muted/80 focus:border-brand focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTERS.map((filter) => {
            const active = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => onStatusFilterChange(filter.value)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-brand text-white"
                    : "border border-line bg-paper text-muted hover:border-brand/30 hover:text-brand"
                }`}
              >
                {filter.label}
                <span
                  className={`font-mono text-[10px] ${
                    active ? "text-white/70" : "text-muted"
                  }`}
                >
                  {countFor(filter.value)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2 dashboard-scroll">
        {error ? (
          <div className="m-2 rounded-xl border border-clay-line bg-clay-soft p-3 text-xs leading-relaxed text-clay-ink">
            {error}
            <button
              type="button"
              onClick={onRefresh}
              className="mt-2 block font-medium underline underline-offset-2"
            >
              Coba lagi
            </button>
          </div>
        ) : null}

        {loading && scans.length === 0 ? (
          <div className="space-y-2 p-1" aria-label="Memuat riwayat">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-3 rounded-2xl p-2"
              >
                <div className="h-14 w-14 rounded-xl bg-soft" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 rounded-full bg-soft" />
                  <div className="h-2.5 w-1/2 rounded-full bg-soft" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!loading && !error && scans.length === 0 ? (
          <div className="mx-2 mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper px-4 py-8 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-brand">
              <Scan size={18} />
            </span>
            <p className="mt-3 text-sm font-medium">Belum ada scan</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {searchQuery || statusFilter !== "all"
                ? "Coba ubah kata kunci atau filter status."
                : "Unggah foto hama pertama Anda di panel Live Scan."}
            </p>
          </div>
        ) : null}

        {scans.length > 0 ? (
          <ul className="space-y-1">
            {scans.map((scan) => {
              const active = selectedId === scan.id;
              return (
                <li key={scan.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(scan.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl p-2 text-left transition-colors ${
                      active
                        ? "bg-soft ring-1 ring-brand/20"
                        : "hover:bg-soft/60"
                    }`}
                  >
                    <Thumbnail
                      src={scan.image_url}
                      alt={scan.top_class.name ?? "Scan hama"}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-1 text-sm font-medium text-ink">
                          {scan.confirmed?.name ??
                            scan.top_class.name ??
                            "Tidak diketahui"}
                        </p>
                        <span className="shrink-0 font-mono text-[11px] text-muted">
                          {percent(scan.max_confidence, 0)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatDateTime(scan.created_at)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          status={scan.status}
                          label={scan.status_label}
                        />
                        {scan.confirmed ? (
                          <span className="text-[10px] font-medium text-verified">
                            Dikonfirmasi
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
