import type { HTMLAttributes, Ref } from "react";
import { CartesianChart } from "./cartesian-chart";
import type { ChartCurve } from "./chart-model";
import type { TelemetryTone } from "./sparkline";

export interface AreaChartSeries {
  readonly id: string;
  readonly label: string;
  /** Samples share indices with labels and other series, starting at index 0.
   * Shorter arrays stop at their last index; nonfinite samples create gaps.
   */
  readonly data: readonly number[];
  /** Explicit semantic color; omitted tones cycle through the theme palette. */
  readonly tone?: TelemetryTone;
  readonly dashed?: boolean;
}

export interface AreaChartProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly series: readonly AreaChartSeries[];
  /** Index labels define the same domain as samples; the longest array sets the domain length. */
  readonly labels?: readonly string[];
  /** Plot height at the default font scale, in CSS pixels. */
  readonly height?: number;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly min?: number;
  readonly max?: number;
  readonly showGrid?: boolean;
  readonly showLegend?: boolean;
  readonly interactive?: boolean;
  readonly label?: string;
  readonly curve?: ChartCurve;
  readonly hiddenSeries?: readonly string[];
  readonly defaultHiddenSeries?: readonly string[];
  readonly onHiddenSeriesChange?: (hidden: readonly string[]) => void;
  readonly legendInteractive?: boolean;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}

export function AreaChart(props: AreaChartProps) {
  return <CartesianChart {...props} kind="area" />;
}
