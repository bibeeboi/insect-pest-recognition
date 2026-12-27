import type {
  AnalyticsSummaryResponse,
  ClassListResponse,
  HealthResponse,
  ModelComparisonResponse,
  ModelMode,
  ModelStatus,
  PestClassDetail,
  PredictResponse,
  ScanDetail,
  ScanListParams,
  ScanListResponse,
  Settings,
} from "@/lib/types";

const configuredBase = (process.env.NEXT_PUBLIC_API_URL ?? "")
  .trim()
  .replace(/\/+$/, "");

export const API_BASE = configuredBase;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function classSampleUrl(classId: number): string {
  return `${API_BASE}/api/v1/classes/${classId}/sample`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      cache: "no-store",
      ...init,
    });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke layanan. Pastikan server sudah berjalan.",
      0,
    );
  }

  if (!response.ok) {
    let detail = `Permintaan gagal (${response.status}).`;
    try {
      const body = await response.json();
      if (typeof body?.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body?.detail)) {
        const joined = body.detail
          .map((item: { msg?: string }) => item?.msg)
          .filter(Boolean)
          .join(", ");
        if (joined) {
          detail = joined;
        }
      }
    } catch {
      // keep default message
    }
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as T;
}

export const api = {
  health: () => request<HealthResponse>("/api/v1/health"),

  modelStatus: () => request<ModelStatus[]>("/api/v1/models/status"),

  classes: (search?: string, limit = 200) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (search?.trim()) {
      params.set("search", search.trim());
    }
    return request<ClassListResponse>(`/api/v1/classes?${params.toString()}`);
  },

  classDetail: (classId: number) =>
    request<PestClassDetail>(`/api/v1/classes/${classId}`),

  predict: (
    file: File,
    options: { model?: ModelMode; topK?: number; explain?: boolean } = {},
  ) => {
    const form = new FormData();
    form.append("file", file);
    if (options.model) {
      form.append("model", options.model);
    }
    if (options.topK) {
      form.append("top_k", String(options.topK));
    }
    if (options.explain !== undefined) {
      form.append("explain", String(options.explain));
    }
    return request<PredictResponse>("/api/v1/predict", {
      method: "POST",
      body: form,
    });
  },

  scans: (params: ScanListParams = {}) => {
    const query = new URLSearchParams();
    if (params.status) {
      query.set("status", params.status);
    }
    if (params.search?.trim()) {
      query.set("search", params.search.trim());
    }
    if (params.limit) {
      query.set("limit", String(params.limit));
    }
    if (params.offset) {
      query.set("offset", String(params.offset));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request<ScanListResponse>(`/api/v1/scans${suffix}`);
  },

  scan: (scanId: string) => request<ScanDetail>(`/api/v1/scans/${scanId}`),

  confirmScan: (
    scanId: string,
    payload: { class_id?: number | null; note?: string | null },
  ) =>
    request<ScanDetail>(`/api/v1/scans/${scanId}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  analyticsSummary: () =>
    request<AnalyticsSummaryResponse>("/api/v1/analytics/summary"),

  modelComparison: () =>
    request<ModelComparisonResponse>("/api/v1/models/comparison"),

  settings: () => request<Settings>("/api/v1/settings"),

  updateSettings: (payload: Partial<Settings>) =>
    request<Settings>("/api/v1/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
};
