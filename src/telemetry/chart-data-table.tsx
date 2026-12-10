import { sampleAt } from "./chart-model";
export function ChartDataTable({
  label,
  labels,
  count,
  series,
  formatValue,
  unit,
  rowIds,
}: {
  readonly label: string;
  readonly labels: readonly string[];
  readonly count: number;
  readonly series: readonly {
    readonly id: string;
    readonly label: string;
    readonly data: readonly (number | null | undefined)[];
  }[];
  readonly formatValue: (value: number) => string;
  readonly unit?: string;
  readonly rowIds?: readonly string[];
}) {
  return (
    <div className="rk-sr-only">
      <table>
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            {series.map((entry) => (
              <th key={entry.id} scope="col">
                {entry.label}
                {unit ? ` (${unit})` : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: count }, (_, position) => position).map((position) => (
            <tr key={rowIds?.[position] ?? position}>
              <th scope="row">{labels[position] ?? String(position + 1)}</th>
              {series.map((entry) => {
                const value = sampleAt(entry.data, position);
                return <td key={entry.id}>{value === undefined ? "—" : formatValue(value)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
