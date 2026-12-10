import { type BarChartProps, CategoryChart } from "./bar-chart";

export interface StackedBarChartProps extends BarChartProps {
  /** Percent stacks normalize positive and negative totals independently. */
  readonly mode?: "absolute" | "percent";
}
export function StackedBarChart({
  mode = "absolute",
  label = "Stacked bar chart",
  ...rest
}: StackedBarChartProps) {
  return <CategoryChart {...rest} label={label} stacking={mode} />;
}
