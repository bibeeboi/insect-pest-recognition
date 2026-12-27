"use client";

interface SeriesPoint {
  x: number;
  y: number;
}

interface Series {
  name: string;
  color: string;
  points: SeriesPoint[];
  dashed?: boolean;
}

interface LineChartProps {
  title: string;
  series: Series[];
  valueFormatter?: (value: number) => string;
}

export function LineChart({
  title,
  series,
  valueFormatter = (value) => value.toFixed(2),
}: LineChartProps) {
  const width = 600;
  const height = 220;
  const padding = { top: 14, right: 14, bottom: 26, left: 50 };
  const allPoints = series.flatMap((item) => item.points);

  if (allPoints.length === 0) {
    return null;
  }

  const xMin = Math.min(...allPoints.map((point) => point.x));
  const xMax = Math.max(...allPoints.map((point) => point.x));
  const yMinRaw = Math.min(...allPoints.map((point) => point.y));
  const yMaxRaw = Math.max(...allPoints.map((point) => point.y));
  const ySpan =
    yMaxRaw - yMinRaw || Math.max(Math.abs(yMaxRaw), 1) * 0.12;
  const yMin = Math.max(0, yMinRaw - ySpan * 0.12);
  const yMax = yMaxRaw + ySpan * 0.12;
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const sx = (value: number) =>
    xMax === xMin
      ? padding.left + plotWidth / 2
      : padding.left +
        ((value - xMin) / (xMax - xMin)) * plotWidth;
  const sy = (value: number) =>
    padding.top +
    plotHeight -
    ((value - yMin) / (yMax - yMin || 1)) * plotHeight;

  const yTicks = Array.from(
    { length: 4 },
    (_, index) => yMin + ((yMax - yMin) * index) / 3,
  );
  const xTicks = Array.from(
    new Set(
      Array.from({ length: 5 }, (_, index) =>
        Math.round(xMin + ((xMax - xMin) * index) / 4),
      ),
    ),
  );

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-medium">{title}</h4>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
          {series.map((item) => (
            <span key={item.name} className="inline-flex items-center gap-1.5">
              <span
                className="h-0.5 w-4 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
          ))}
        </div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-3 h-auto w-full"
        role="img"
        aria-label={title}
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={sy(tick)}
              y2={sy(tick)}
              stroke="#dde4d6"
              strokeWidth="1"
            />
            <text
              x={padding.left - 8}
              y={sy(tick) + 3}
              textAnchor="end"
              fontSize="10"
              fill="#5f6f63"
              fontFamily="ui-monospace, monospace"
            >
              {valueFormatter(tick)}
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <text
            key={tick}
            x={sx(tick)}
            y={height - 7}
            textAnchor="middle"
            fontSize="10"
            fill="#5f6f63"
            fontFamily="ui-monospace, monospace"
          >
            {tick}
          </text>
        ))}
        {series.map((item) => {
          const path = item.points
            .map(
              (point, index) =>
                `${index === 0 ? "M" : "L"} ${sx(point.x).toFixed(2)} ${sy(point.y).toFixed(2)}`,
            )
            .join(" ");
          return (
            <path
              key={item.name}
              d={path}
              fill="none"
              stroke={item.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={item.dashed ? "6 5" : undefined}
            />
          );
        })}
      </svg>
    </div>
  );
}
