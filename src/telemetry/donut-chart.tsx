import { CompositionChart, type CompositionChartProps } from "./composition-chart";

export interface DonutChartProps extends CompositionChartProps {
  /** Ring thickness in a 100 × 100 viewBox; bounded to 1..47, defaults to 20. */
  readonly thickness?: number;
}

export function DonutChart(props: DonutChartProps) {
  return <CompositionChart {...props} kind="donut" />;
}
