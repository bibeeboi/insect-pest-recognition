from __future__ import annotations

from pydantic import BaseModel


class TrainingPoint(BaseModel):
    epoch: int
    stage: str
    learning_rate: float
    train_loss: float
    train_acc: float
    val_loss: float
    val_acc: float
    epoch_time_sec: float
    is_best: bool


class ModelComparisonItem(BaseModel):
    key: str
    display_name: str
    short_name: str
    accuracy: float | None = None
    precision_macro: float | None = None
    recall_macro: float | None = None
    f1_macro: float | None = None
    training_duration_sec: float | None = None
    inference_ms_per_image: float | None = None
    model_size_mb: float | None = None
    parameter_count: int | None = None
    best_epoch: int | None = None
    best_stage: str | None = None
    best_val_acc: float | None = None
    best_val_loss: float | None = None
    epochs_run: int | None = None
    confusion_matrix_url: str
    history: list[TrainingPoint]


class DatasetSplitInfo(BaseModel):
    samples: int | None = None
    classes_present: int | None = None


class DatasetSummary(BaseModel):
    num_classes: int
    total_images: int
    splits: dict[str, DatasetSplitInfo]
    validation_status: str | None = None
    image_size: int | None = None
    mean_images_per_class: float | None = None
    device: str | None = None


class ClassGap(BaseModel):
    class_id: int
    name: str
    efficientnet_f1: float
    mobilenet_f1: float
    difference: float


class ModelComparisonResponse(BaseModel):
    models: list[ModelComparisonItem]
    dataset: DatasetSummary
    per_class_gaps: list[ClassGap]
    protocol: dict
    training_comparison_url: str


class TopClassCount(BaseModel):
    class_id: int
    name: str
    count: int


class ScanStatusCounts(BaseModel):
    all: int
    verified: int
    expert_check: int
    disagreement: int


class ScanStats(BaseModel):
    total_scans: int
    status_counts: ScanStatusCounts
    confirmed_count: int
    top_classes: list[TopClassCount]
    avg_inference_ms: dict[str, float | None]
    avg_total_ms: float | None = None
    model_uses: dict[str, int]


class AnalyticsSummaryResponse(BaseModel):
    scans: ScanStats
    models: list[ModelComparisonItem]
    dataset: DatasetSummary
    per_class_gaps: list[ClassGap]
    protocol: dict
