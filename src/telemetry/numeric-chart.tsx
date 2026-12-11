import type { ReactNode } from "react";
import { shortenAxisLabel } from "./chart-model";
import { interpolateNumeric } from "./histogram-model";

/** Keep generated tick labels short; raw samples retain their exact formatter. */
export function numericTickText(value: number, format: (value: number) => string): string {
  return format === String ? String(Number(value.toPrecision(6))) : format(value);
}

export function numericTicks(min: number, max: number): readonly number[] {
  return [...new Set(Array.from({ length: 4 }, (_, index) => interpolateNumeric(min, max, index / 3)))];
}

export function numericLayout(
  width: number,
  height: number,
  font: number,
  yLabels: readonly string[],
  showGrid: boolean,
) {
  const longest = yLabels.reduce((length, label) => Math.max(length, Array.from(label).length), 1);
  const left = showGrid
    ? Math.min(width * 0.45, Math.max(font * 2.5, longest * font * 0.62 + font))
    : Math.min(font, width * 0.1);
  const right = Math.min(font, width * 0.1),
    top = Math.min(font, height * 0.1),
    bottom = Math.min(font * 2.2, height * 0.3);
  return { left, top, width: Math.max(1, width - left - right), height: Math.max(1, height - top - bottom) };
}

export function NumericAxes({
  xTicks,
  yTicks,
  xAt,
  yAt,
  formatX,
  formatY,
  box,
  fontSize,
}: {
  readonly xTicks: readonly number[];
  readonly yTicks: readonly number[];
  readonly xAt: (value: number) => number;
  readonly yAt: (value: number) => number;
  readonly formatX: (value: number) => string;
  readonly formatY: (value: number) => string;
  readonly box: ReturnType<typeof numericLayout>;
  readonly fontSize: number;
}) {
  const widest =
    xTicks.reduce((length, value) => Math.max(length, Array.from(formatX(value)).length), 1) *
    fontSize *
    0.62;
  const ticks =
    xTicks.length > 2 && box.width < widest * (xTicks.length + 1)
      ? xTicks.filter((_, index) => index === 0 || index === xTicks.length - 1)
      : xTicks;
  const budget = ticks.length <= 2 ? box.width * 0.45 : (box.width / Math.max(1, ticks.length - 1)) * 0.6;
  const label = (text: string, width: number): ReactNode => (
    <>
      <title>{text}</title>
      {shortenAxisLabel(text, width, fontSize)}
    </>
  );
  return (
    <>
      {yTicks.map((value) => (
        <g key={value}>
          <line
            className="rk-numeric-grid"
            x1={box.left}
            x2={box.left + box.width}
            y1={yAt(value)}
            y2={yAt(value)}
          />
          <text
            className="rk-numeric-axis rk-chart-axis"
            data-rk-axis="y"
            x={box.left - fontSize / 2}
            y={yAt(value) + fontSize * 0.3}
            textAnchor="end"
          >
            {label(formatY(value), box.left - fontSize)}
          </text>
        </g>
      ))}
      {ticks.map((value, index) => (
        <g key={value}>
          <line
            className="rk-numeric-grid"
            x1={xAt(value)}
            x2={xAt(value)}
            y1={box.top}
            y2={box.top + box.height}
          />
          <text
            className="rk-numeric-axis rk-chart-axis"
            data-rk-axis="x"
            x={xAt(value)}
            y={box.top + box.height + fontSize * 1.5}
            textAnchor={
              ticks.length === 1
                ? "middle"
                : index === 0
                  ? "start"
                  : index === ticks.length - 1
                    ? "end"
                    : "middle"
            }
          >
            {label(formatX(value), budget)}
          </text>
        </g>
      ))}
    </>
  );
}
