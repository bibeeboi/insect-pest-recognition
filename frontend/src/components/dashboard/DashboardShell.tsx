"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";

import { AnalyticsView } from "@/components/dashboard/AnalyticsView";
import { CatalogView } from "@/components/dashboard/CatalogView";
import { CompareView } from "@/components/dashboard/CompareView";
import { FeedPanel } from "@/components/dashboard/FeedPanel";
import { LiveScanView } from "@/components/dashboard/LiveScanView";
import { PredictionPanel } from "@/components/dashboard/PredictionPanel";
import { SettingsView } from "@/components/dashboard/SettingsView";
import {
  MobileNav,
  MobileTopBar,
  Sidebar,
  type TabKey,
} from "@/components/dashboard/Sidebar";
import { api, ApiError } from "@/lib/api";
import { MAX_UPLOAD_MB } from "@/lib/constants";
import type {
  HealthResponse,
  ModelMode,
  ScanCounts,
  ScanDetail,
  ScanStatus,
  ScanSummary,
  Settings,
} from "@/lib/types";

const DEFAULT_SETTINGS: Settings = {
  default_mode: "both",
  top_k: 5,
  show_heatmap: true,
  auto_save_history: true,
  confidence_threshold: 0.6,
};

const DEFAULT_COUNTS: ScanCounts = {
  all: 0,
  verified: 0,
  expert_check: 0,
  disagreement: 0,
};

const TAB_KEYS: TabKey[] = [
  "scan",
  "compare",
  "catalog",
  "analytics",
  "settings",
];

function parseTab(value: string | null): TabKey {
  return TAB_KEYS.includes(value as TabKey) ? (value as TabKey) : "scan";
}

export function DashboardShell() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabKey>(() =>
    parseTab(searchParams.get("tab")),
  );

  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [mode, setMode] = useState<ModelMode>(DEFAULT_SETTINGS.default_mode);
  const [explain, setExplain] = useState(DEFAULT_SETTINGS.show_heatmap);
  const [topK, setTopK] = useState(DEFAULT_SETTINGS.top_k);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoaded, setHealthLoaded] = useState(false);

  const [scans, setScans] = useState<ScanSummary[]>([]);
  const [counts, setCounts] = useState<ScanCounts>(DEFAULT_COUNTS);
  const [totalScans, setTotalScans] = useState(0);
  const [scansLoading, setScansLoading] = useState(true);
  const [scansError, setScansError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ScanStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedScan, setSelectedScan] = useState<ScanDetail | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(
    null,
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingScanId, setLoadingScanId] = useState<string | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const previewUrlRef = useRef<string | null>(null);
  const scanRequestRef = useRef(0);

  const changeTab = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    const url = tab === "scan" ? "/dashboard" : `/dashboard?tab=${tab}`;
    window.history.replaceState(null, "", url);
  }, []);

  const clearPendingPreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPendingPreviewUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const refreshHealth = useCallback(() => {
    api
      .health()
      .then((response) => setHealth(response))
      .catch(() => setHealth(null))
      .finally(() => setHealthLoaded(true));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .settings()
      .then((response) => {
        if (!active) {
          return;
        }
        setSettings(response);
        setMode(response.default_mode);
        setExplain(response.show_heatmap);
        setTopK(response.top_k);
      })
      .catch(() => {
        // keep defaults when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(searchQuery),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const refreshScans = useCallback(async () => {
    const requestId = ++scanRequestRef.current;
    setScansLoading(true);
    setScansError(null);
    try {
      const response = await api.scans({
        status: statusFilter === "all" ? undefined : statusFilter,
        search: debouncedSearch || undefined,
        limit: 60,
      });
      if (requestId !== scanRequestRef.current) {
        return;
      }
      setScans(response.items);
      setCounts(response.counts);
      setTotalScans(response.total);
    } catch (caught: unknown) {
      if (requestId !== scanRequestRef.current) {
        return;
      }
      setScansError(
        caught instanceof ApiError
          ? caught.message
          : "Gagal memuat riwayat scan.",
      );
    } finally {
      if (requestId === scanRequestRef.current) {
        setScansLoading(false);
      }
    }
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    void refreshScans();
  }, [refreshScans]);

  const handleAnalyze = useCallback(
    async (file: File) => {
      setAnalyzeError(null);
      if (!file.type.startsWith("image/")) {
        setAnalyzeError("File harus berupa gambar JPG, PNG, atau WEBP.");
        return;
      }
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        setAnalyzeError(
          `Ukuran gambar melebihi ${MAX_UPLOAD_MB} MB.`,
        );
        return;
      }

      clearPendingPreview();
      const previewUrl = URL.createObjectURL(file);
      previewUrlRef.current = previewUrl;
      setPendingPreviewUrl(previewUrl);
      setSelectedScan(null);
      setLoadingScanId(null);
      setIsAnalyzing(true);

      try {
        const response = await api.predict(file, {
          model: mode,
          topK,
          explain,
        });
        let detail: ScanDetail;
        if (response.scan_id) {
          detail = await api.scan(response.scan_id);
        } else {
          detail = {
            id: "live",
            created_at: response.created_at ?? new Date().toISOString(),
            status: response.consensus.status,
            status_label: response.consensus.label,
            system_status: response.consensus.status,
            system_status_label: response.consensus.label,
            mode: response.mode,
            total_ms: response.total_ms,
            image: response.image,
            results: response.results,
            consensus: response.consensus,
            guidance: response.guidance,
            confirmed: null,
          };
        }
        setSelectedScan(detail);
        clearPendingPreview();
        if (response.saved) {
          void refreshScans();
        }
      } catch (caught: unknown) {
        setAnalyzeError(
          caught instanceof ApiError
            ? caught.message
            : "Terjadi kesalahan saat menganalisis gambar.",
        );
        clearPendingPreview();
      } finally {
        setIsAnalyzing(false);
      }
    },
    [mode, topK, explain, refreshScans, clearPendingPreview],
  );

  const handleSelectScan = useCallback(
    async (scanId: string) => {
      if (isAnalyzing) {
        return;
      }
      setAnalyzeError(null);
      clearPendingPreview();
      setLoadingScanId(scanId);
      try {
        const detail = await api.scan(scanId);
        setSelectedScan(detail);
        changeTab("scan");
      } catch (caught: unknown) {
        setAnalyzeError(
          caught instanceof ApiError
            ? caught.message
            : "Gagal memuat detail scan.",
        );
      } finally {
        setLoadingScanId(null);
      }
    },
    [isAnalyzing, clearPendingPreview, changeTab],
  );

  const handleConfirm = useCallback(
    async (classId: number | null, note: string | null) => {
      if (!selectedScan || selectedScan.id === "live") {
        return;
      }
      const updated = await api.confirmScan(selectedScan.id, {
        class_id: classId,
        note,
      });
      setSelectedScan(updated);
      void refreshScans();
    },
    [selectedScan, refreshScans],
  );

  const handleResetScan = useCallback(() => {
    clearPendingPreview();
    setSelectedScan(null);
    setAnalyzeError(null);
    setLoadingScanId(null);
  }, [clearPendingPreview]);

  const handleSettingsSaved = useCallback((updated: Settings) => {
    setSettings(updated);
    setMode(updated.default_mode);
    setExplain(updated.show_heatmap);
    setTopK(updated.top_k);
  }, []);

  const selectedId =
    selectedScan && selectedScan.id !== "live" ? selectedScan.id : null;

  return (
    <div className="dashboard-bg flex h-[100dvh] overflow-hidden">
      <Sidebar activeTab={activeTab} onChange={changeTab} health={health} />

      <div className="flex min-h-0 flex-1 flex-col">
        <MobileTopBar activeTab={activeTab} health={health} />

        {healthLoaded && !health ? (
          <div className="flex items-center justify-between gap-3 border-b border-expert-line bg-expert-soft px-4 py-2 text-xs text-expert">
            <span className="flex items-start gap-2">
              <WarningCircle size={15} weight="fill" className="mt-0.5 shrink-0" />
              Layanan belum terhubung. Muat ulang status untuk mencoba lagi.
            </span>
            <button
              type="button"
              onClick={refreshHealth}
              className="inline-flex shrink-0 items-center gap-1.5 font-medium underline underline-offset-2"
            >
              <ArrowClockwise size={13} />
              Coba lagi
            </button>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto dashboard-scroll">
          {activeTab === "scan" ? (
            <div className="grid min-h-0 grid-cols-1 lg:h-full lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_390px]">
              <FeedPanel
                className="order-3 border-t border-line lg:order-1 lg:h-full lg:border-r lg:border-t-0"
                scans={scans}
                counts={counts}
                total={totalScans}
                loading={scansLoading}
                error={scansError}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                selectedId={selectedId}
                onSelect={handleSelectScan}
                onRefresh={() => void refreshScans()}
              />

              <div className="order-1 flex min-h-0 flex-col gap-4 p-4 md:p-6 lg:h-full lg:overflow-y-auto dashboard-scroll">
                <LiveScanView
                  mode={mode}
                  onModeChange={setMode}
                  topK={topK}
                  scan={selectedScan}
                  pendingPreviewUrl={pendingPreviewUrl}
                  analyzing={isAnalyzing}
                  loadingScan={loadingScanId !== null}
                  error={analyzeError}
                  onAnalyze={(file) => void handleAnalyze(file)}
                  onReset={handleResetScan}
                />
                <div className="rounded-2xl border border-line bg-surface xl:hidden">
                  <PredictionPanel
                    scan={selectedScan}
                    analyzing={isAnalyzing}
                    loadingScan={loadingScanId !== null}
                    onConfirm={handleConfirm}
                  />
                </div>
              </div>

              <aside className="order-2 hidden min-h-0 border-l border-line bg-surface xl:flex xl:h-full xl:flex-col xl:overflow-y-auto dashboard-scroll">
                <PredictionPanel
                  scan={selectedScan}
                  analyzing={isAnalyzing}
                  loadingScan={loadingScanId !== null}
                  onConfirm={handleConfirm}
                />
              </aside>
            </div>
          ) : (
            <div className="min-h-full">
              {activeTab === "compare" ? (
                <CompareView
                  onTryCompare={() => {
                    setMode("both");
                    changeTab("scan");
                  }}
                />
              ) : null}
              {activeTab === "catalog" ? <CatalogView /> : null}
              {activeTab === "analytics" ? (
                <AnalyticsView
                  onStartScan={() => changeTab("scan")}
                  onOpenCompare={() => changeTab("compare")}
                />
              ) : null}
              {activeTab === "settings" ? (
                <SettingsView
                  settings={settings}
                  health={health}
                  onSaved={handleSettingsSaved}
                  onRefreshHealth={refreshHealth}
                />
              ) : null}
            </div>
          )}
        </div>

        <MobileNav activeTab={activeTab} onChange={changeTab} />
      </div>
    </div>
  );
}
