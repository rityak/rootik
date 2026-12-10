import type { AreaChartProps, AreaChartSeries } from "./area-chart";
import { CartesianChart } from "./cartesian-chart";
export interface LineChartSeries extends Omit<AreaChartSeries, "data"> {
  readonly data: readonly (number | null)[];
}
export interface LineChartProps extends Omit<AreaChartProps, "series"> {
  readonly series: readonly LineChartSeries[];
}
/** Linear, unfilled Cartesian series with shared-index gaps and full accessible data. */
export function LineChart({ label = "Line chart", ...rest }: LineChartProps) {
  return <CartesianChart {...rest} label={label} kind="line" />;
}
