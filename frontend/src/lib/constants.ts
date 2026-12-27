import type { ModelMode } from "@/lib/types";

export const MODE_LABEL: Record<ModelMode, string> = {
  efficientnet_b0: "Mode Presisi",
  mobilenet_v2: "Mode Cepat",
  both: "Dual Model",
};

export const MODE_SHORT: Record<ModelMode, string> = {
  efficientnet_b0: "EfficientNet-B0",
  mobilenet_v2: "MobileNetV2",
  both: "EfficientNet + MobileNetV2",
};

export const MAX_UPLOAD_MB = 10;
