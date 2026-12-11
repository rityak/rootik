import { CompositionChart, type CompositionChartProps } from "./composition-chart";

export interface WaffleChartProps extends CompositionChartProps {
  /** Deterministically allocated cells; bounded to 1..1000, defaults to 100. */
  readonly cells?: number;
  /** Grid columns, bounded to 1..50 and the number of cells; defaults to 10. */
  readonly columns?: number;
}

export function WaffleChart(props: WaffleChartProps) {
  return <CompositionChart {...props} kind="waffle" />;
}
