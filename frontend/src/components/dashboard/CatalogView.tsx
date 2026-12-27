"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowClockwise,
  Leaf,
  MagnifyingGlass,
  WarningCircle,
  X,
} from "@phosphor-icons/react";

import { api, ApiError, classSampleUrl } from "@/lib/api";
import { percent } from "@/lib/format";
import type {
  ModelKey,
  PestClass,
  PestClassDetail,
} from "@/lib/types";

const MODEL_ORDER: ModelKey[] = ["efficientnet_b0", "mobilenet_v2"];

const MODEL_ROLE: Record<ModelKey, string> = {
  efficientnet_b0: "Mode Presisi",
  mobilenet_v2: "Mode Cepat",
};

function SampleImage({
  classId,
  name,
  className = "",
}: {
  classId: number;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-soft text-muted ${className}`}
      >
        <Leaf size={22} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={classSampleUrl(classId)}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function CatalogView() {
  const [classes, setClasses] = useState<PestClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PestClassDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .classes()
      .then((response) => {
        if (active) {
          setClasses(response.items);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Gagal memuat katalog hama.",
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

  const closeDetail = useCallback(() => {
    setSelectedId(null);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(false);
  }, []);

  useEffect(() => {
    if (selectedId === null) {
      return;
    }
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDetail();
      }
    };
    window.addEventListener("keydown", handler);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = previous;
    };
  }, [selectedId, closeDetail]);

  const openDetail = (classId: number) => {
    setSelectedId(classId);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    api
      .classDetail(classId)
      .then((response) => setDetail(response))
      .catch((caught: unknown) => {
        setDetailError(
          caught instanceof ApiError
            ? caught.message
            : "Gagal memuat detail kelas.",
        );
      })
      .finally(() => setDetailLoading(false));
  };

  const support =
    detail?.metrics.efficientnet_b0?.support ??
    detail?.metrics.mobilenet_v2?.support ??
    null;

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 p-4 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Katalog 102 Hama
          </h2>
          <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-muted">
            Jelajahi seluruh kelas IP102 lengkap dengan contoh citra uji, skor
            F1 per model, dan saran penanganan umum.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari hama atau nomor kelas..."
            aria-label="Cari hama di katalog"
            className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-sm text-ink placeholder:text-muted/80 focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      <p className="text-xs text-muted">
        Menampilkan{" "}
        <span className="font-mono text-ink">{filtered.length}</span> dari{" "}
        <span className="font-mono text-ink">{classes.length || 102}</span>{" "}
        kelas
      </p>

      {loading ? (
        <div
          className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
          aria-busy="true"
        >
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-line bg-surface p-2.5"
            >
              <div className="aspect-[4/3] rounded-xl bg-soft" />
              <div className="mt-3 h-3 w-1/3 rounded-full bg-soft" />
              <div className="mt-2 h-3.5 w-3/4 rounded-full bg-soft" />
            </div>
          ))}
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
            onClick={() => setReloadKey((value) => value + 1)}
            className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"
          >
            <ArrowClockwise size={14} />
            Coba lagi
          </button>
        </div>
      ) : null}

      {!loading && !error && filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface px-5 py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand">
            <MagnifyingGlass size={20} />
          </span>
          <p className="mt-3 text-sm font-medium">Tidak ada kelas ditemukan</p>
          <p className="mt-1 text-xs text-muted">
            Coba kata kunci lain, misalnya &ldquo;hopper&rdquo; atau
            &ldquo;borer&rdquo;.
          </p>
        </div>
      ) : null}

      {!loading && !error && filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <button
              key={item.class_id}
              type="button"
              onClick={() => openDetail(item.class_id)}
              className="group rounded-2xl border border-line bg-surface p-2.5 text-left transition-colors hover:border-brand/40 hover:bg-white"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-soft">
                {item.sample_url ? (
                  <SampleImage
                    classId={item.class_id}
                    name={item.name}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">
                    <Leaf size={24} />
                  </div>
                )}
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] text-muted">{item.label}</p>
                <p className="font-mono text-[10px] text-muted">
                  {item.metrics.efficientnet_b0?.support ??
                    item.metrics.mobilenet_v2?.support ??
                    "-"}{" "}
                  uji
                </p>
              </div>
              <p className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-ink">
                {item.name}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-line/80 pt-2 text-[11px] text-muted">
                <span className="font-mono">
                  Ef{" "}
                  {item.metrics.efficientnet_b0
                    ? percent(item.metrics.efficientnet_b0.f1_score, 0)
                    : "-"}
                </span>
                <span className="font-mono">
                  Mob{" "}
                  {item.metrics.mobilenet_v2
                    ? percent(item.metrics.mobilenet_v2.f1_score, 0)
                    : "-"}
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : null}

      {selectedId !== null ? (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
            onClick={closeDetail}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Detail kelas hama"
            className="relative z-50 flex h-full w-full max-w-xl flex-col border-l border-line bg-paper shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-muted">
                  {detail?.label ?? `#${String(selectedId).padStart(3, "0")}`}
                </p>
                <h3 className="mt-0.5 truncate text-lg font-semibold tracking-tight">
                  {detail?.name ?? "Memuat kelas..."}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup detail"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:bg-soft hover:text-ink"
              >
                <X size={15} weight="bold" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 dashboard-scroll">
              {detailLoading ? (
                <div className="space-y-4" aria-busy="true">
                  <div className="aspect-[16/10] animate-pulse rounded-2xl bg-soft" />
                  <div className="h-24 animate-pulse rounded-2xl bg-soft" />
                  <div className="h-40 animate-pulse rounded-2xl bg-soft" />
                </div>
              ) : null}

              {detailError ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-clay-line bg-clay-soft p-4 text-sm text-clay-ink"
                >
                  {detailError}
                  <button
                    type="button"
                    onClick={() => openDetail(selectedId)}
                    className="mt-2 block font-medium underline underline-offset-2"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : null}

              {detail ? (
                <>
                  <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-ink">
                    {detail.sample_url ? (
                      <SampleImage
                        classId={detail.class_id}
                        name={detail.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Leaf size={28} className="text-white/40" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 font-mono text-[11px] text-muted">
                    <span className="rounded-full border border-line bg-surface px-2.5 py-1">
                      Kelas #{detail.class_id}
                    </span>
                    <span className="rounded-full border border-line bg-surface px-2.5 py-1">
                      Target index {detail.target_index}
                    </span>
                    <span className="rounded-full border border-line bg-surface px-2.5 py-1">
                      Support {support ?? "-"} citra uji
                    </span>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold tracking-tight">
                        Saran Penanganan
                      </h4>
                      <span className="rounded-full bg-soft px-2 py-1 text-[10px] font-medium text-muted">
                        {detail.guidance.category}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {detail.guidance.summary}
                    </p>
                    <ol className="mt-3 space-y-2.5">
                      {detail.guidance.steps.map((step, index) => (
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
                      {detail.guidance.disclaimer}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {MODEL_ORDER.map((key) => {
                      const metrics = detail.metrics[key];
                      return (
                        <div
                          key={key}
                          className="rounded-2xl border border-line bg-surface p-4"
                        >
                          <p className="font-mono text-[10px] text-muted">
                            {MODEL_ROLE[key]}
                          </p>
                          <h4 className="mt-0.5 text-sm font-semibold tracking-tight">
                            {key === "efficientnet_b0"
                              ? "EfficientNet-B0"
                              : "MobileNetV2"}
                          </h4>
                          <p className="mt-3 text-2xl font-semibold tracking-tight">
                            {metrics ? percent(metrics.f1_score) : "-"}
                          </p>
                          <p className="text-[11px] text-muted">F1-score</p>
                          <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[11px]">
                            <div>
                              <dt className="text-muted">Presisi</dt>
                              <dd className="mt-0.5 font-mono">
                                {metrics ? percent(metrics.precision) : "-"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-muted">Recall</dt>
                              <dd className="mt-0.5 font-mono">
                                {metrics ? percent(metrics.recall) : "-"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-muted">Support</dt>
                              <dd className="mt-0.5 font-mono">
                                {metrics?.support ?? "-"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-muted">Diprediksi</dt>
                              <dd className="mt-0.5 font-mono">
                                {metrics?.predicted_count ?? "-"}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
