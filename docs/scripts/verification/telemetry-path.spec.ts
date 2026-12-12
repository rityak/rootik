import { expect, test } from "@playwright/test";
import { buildBezierArea, buildBezierLine } from "../../../src/telemetry/path";

function samples(values: number[]) {
  return values.map((y, i) => ({ x: i * 12, y, value: y }));
}

test("a constant ramp keeps its slope through every sample", () => {
  const points = samples([0, 6, 12, 18]);
  const line = buildBezierLine(points);
  expect(line).toBe("M 0 0 C 4 2, 8 4, 12 6 C 16 8, 20 10, 24 12 C 28 14, 32 16, 36 18");
  expect(buildBezierArea(points, 24)).toBe(`${line} L 36 24 L 0 24 Z`);
});

test("curves keep sharp peaks, plateaus and uneven slopes inside each sample interval", () => {
  const points = samples([8, 2, 2, 3, 100, 99, 0, 1]);
  const curves = buildBezierLine(points).split(" C ").slice(1);
  expect(curves.length).toBe(points.length - 1);
  curves.forEach((segment, i) => {
    const from = points[i]?.y;
    const to = points[i + 1]?.y;
    if (from === undefined || to === undefined) throw new Error("Missing sample");
    const [, a, , b, , end] = segment.split(/,? /).map(Number);
    expect(end).toBe(to);
    for (const control of [a, b]) {
      expect(control).toBeGreaterThanOrEqual(Math.min(from, to));
      expect(control).toBeLessThanOrEqual(Math.max(from, to));
    }
    if (i === 1) expect([a, b]).toEqual([2, 2]);
  });
});
