export const LANDING_METRICS = {
  datasetTotal: 7945,
  numClasses: 102,
  splits: { train: 5502, val: 1222, test: 1221 },
  models: [
    {
      key: "mobilenet_v2",
      name: "MobileNetV2",
      role: "Ringan",
      accuracy: 0.4651924651924652,
      inferenceMs: 2.0059531531583894,
      sizeMb: 9.22651195526123,
    },
    {
      key: "efficientnet_b0",
      name: "EfficientNet-B0",
      role: "Akurasi tertinggi",
      accuracy: 0.47174447174447176,
      inferenceMs: 2.067600245698413,
      sizeMb: 16.082573890686035,
    },
  ],
} as const;

export const LANDING_SAMPLES = [
  { src: "/samples/pest-1.jpg", label: "#001", name: "Rice leaf roller" },
  { src: "/samples/pest-2.jpg", label: "#008", name: "Brown plant hopper" },
  { src: "/samples/pest-3.jpg", label: "#023", name: "Corn borer" },
  { src: "/samples/pest-4.jpg", label: "#025", name: "Aphids" },
] as const;
