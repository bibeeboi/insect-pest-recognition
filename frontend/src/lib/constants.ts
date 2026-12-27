import type { ModelMode } from "@/lib/types";

export const MODE_LABEL: Record<ModelMode, string> = {
  efficientnet_b0: "EfficientNet-B0",
  mobilenet_v2: "MobileNetV2",
  both: "Dual Model",
};

export const MAX_UPLOAD_MB = 10;
