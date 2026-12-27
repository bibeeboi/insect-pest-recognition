export type ModelKey = "efficientnet_b0" | "mobilenet_v2";
export type ModelMode = ModelKey | "both";
export type ScanStatus = "verified" | "expert_check" | "disagreement";

export interface PredictionItem {
  class_id: number;
  target_index: number;
  name: string;
  probability: number;
}

export interface ModelPrediction {
  model_key: ModelKey;
  display_name: string;
  short_name: string;
  predictions: PredictionItem[];
  top1: PredictionItem | null;
  inference_ms: number;
  preprocess_ms: number;
  explain_ms: number;
  heatmap_url: string | null;
}

export interface ConsensusInfo {
  status: ScanStatus;
  label: string;
  agreed: boolean;
  confidence: number;
  top_class: PredictionItem;
  threshold: number;
  message: string;
}

export interface GuidanceInfo {
  category: string;
  summary: string;
  steps: string[];
  disclaimer: string;
}

export interface ImageInfo {
  url: string;
  stored_filename?: string | null;
  filename?: string | null;
  width?: number | null;
  height?: number | null;
  size_bytes?: number | null;
}

export interface PredictResponse {
  scan_id: string | null;
  created_at: string | null;
  saved: boolean;
  mode: ModelMode;
  total_ms: number;
  image: ImageInfo;
  results: Partial<Record<ModelKey, ModelPrediction>>;
  consensus: ConsensusInfo;
  guidance: GuidanceInfo;
}

export interface ScanTopClass {
  class_id: number | null;
  name: string | null;
  probability: number | null;
}

export interface ScanConfirmed {
  class_id: number;
  name: string;
  confirmed_at: string | null;
  note: string | null;
}

export interface ScanModelSummary {
  model_key: ModelKey;
  display_name: string | null;
  top_class: PredictionItem | null;
  inference_ms: number | null;
  heatmap_url: string | null;
}

export interface ScanSummary {
  id: string;
  created_at: string;
  image_url: string;
  model_mode: ModelMode;
  status: ScanStatus;
  status_label: string;
  system_status: ScanStatus;
  top_class: ScanTopClass;
  agreed: boolean;
  max_confidence: number | null;
  total_ms: number | null;
  confirmed: ScanConfirmed | null;
  models: ScanModelSummary[];
}

export interface ScanCounts {
  all: number;
  verified: number;
  expert_check: number;
  disagreement: number;
}

export interface ScanListResponse {
  items: ScanSummary[];
  total: number;
  counts: ScanCounts;
}

export interface ScanDetail {
  id: string;
  created_at: string;
  status: ScanStatus;
  status_label: string;
  system_status: ScanStatus;
  system_status_label: string;
  mode: ModelMode;
  total_ms: number;
  image: ImageInfo;
  results: Partial<Record<ModelKey, ModelPrediction>>;
  consensus: ConsensusInfo;
  guidance: GuidanceInfo;
  confirmed: ScanConfirmed | null;
}

export interface ClassMetrics {
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
  predicted_count: number;
}

export interface PestClass {
  class_id: number;
  target_index: number;
  name: string;
  label: string;
  metrics: Partial<Record<ModelKey, ClassMetrics>>;
  sample_url: string | null;
}

export interface PestClassDetail extends PestClass {
  guidance: GuidanceInfo;
}

export interface ClassListResponse {
  items: PestClass[];
  total: number;
  total_classes: number;
}

export interface TrainingPoint {
  epoch: number;
  stage: string;
  learning_rate: number;
  train_loss: number;
  train_acc: number;
  val_loss: number;
  val_acc: number;
  epoch_time_sec: number;
  is_best: boolean;
}

export interface ModelComparisonItem {
  key: ModelKey;
  display_name: string;
  short_name: string;
  accuracy: number | null;
  precision_macro: number | null;
  recall_macro: number | null;
  f1_macro: number | null;
  training_duration_sec: number | null;
  inference_ms_per_image: number | null;
  model_size_mb: number | null;
  parameter_count: number | null;
  best_epoch: number | null;
  best_stage: string | null;
  best_val_acc: number | null;
  best_val_loss: number | null;
  epochs_run: number | null;
  confusion_matrix_url: string;
  history: TrainingPoint[];
}

export interface DatasetSplitInfo {
  samples: number | null;
  classes_present: number | null;
}

export interface DatasetSummary {
  num_classes: number;
  total_images: number;
  splits: Record<string, DatasetSplitInfo>;
  validation_status: string | null;
  image_size: number | null;
  mean_images_per_class: number | null;
  device: string | null;
}

export interface ClassGap {
  class_id: number;
  name: string;
  efficientnet_f1: number;
  mobilenet_f1: number;
  difference: number;
}

export interface ModelComparisonResponse {
  models: ModelComparisonItem[];
  dataset: DatasetSummary;
  per_class_gaps: ClassGap[];
  protocol: Record<string, unknown>;
  training_comparison_url: string;
}

export interface TopClassCount {
  class_id: number;
  name: string;
  count: number;
}

export interface ScanStatusCounts {
  all: number;
  verified: number;
  expert_check: number;
  disagreement: number;
}

export interface ScanStats {
  total_scans: number;
  status_counts: ScanStatusCounts;
  confirmed_count: number;
  top_classes: TopClassCount[];
  avg_inference_ms: Record<string, number | null>;
  avg_total_ms: number | null;
  model_uses: Record<string, number>;
}

export interface AnalyticsSummaryResponse {
  scans: ScanStats;
  models: ModelComparisonItem[];
  dataset: DatasetSummary;
  per_class_gaps: ClassGap[];
  protocol: Record<string, unknown>;
}

export interface Settings {
  default_mode: ModelMode;
  top_k: number;
  show_heatmap: boolean;
  auto_save_history: boolean;
  confidence_threshold: number;
}

export interface ModelStatus {
  key: ModelKey;
  display_name: string;
  short_name: string;
  loaded: boolean;
  error: string | null;
  checkpoint_present: boolean;
  checkpoint_size_mb: number | null;
  parameter_count: number | null;
  device: string | null;
  best_epoch: number | null;
  checkpoint_val_acc: number | null;
}

export interface HealthResponse {
  status: string;
  app: string;
  version: string;
  device: string | null;
  models: ModelStatus[];
  dataset_root_available: boolean;
}

export interface ScanListParams {
  status?: ScanStatus;
  search?: string;
  limit?: number;
  offset?: number;
}
