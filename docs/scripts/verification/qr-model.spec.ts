import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { qrMatrix } from "../../../src/media/qr-model";
import vectors from "./qr-vectors.json" with { type: "json" };

// Every golden was independently rendered and decoded by ZXing-C++ 3.2.2.
test("QR golden payloads retain decodable UTF-8 matrices across versions and RS block boundaries", () => {
  for (const vector of vectors) {
    const matrix = qrMatrix(vector.value);
    expect(matrix?.length).toBe(vector.version * 4 + 17);
    const bits = matrix?.flatMap((line) => line.map((dark) => (dark ? "1" : "0"))).join("") ?? "";
    expect(createHash("sha256").update(bits).digest("hex")).toBe(vector.sha256);
    expect(qrMatrix(vector.value)).toEqual(matrix);
  }
});
test("QR rejects empty, oversized and ill-formed Unicode without truncating or replacement", () => {
  for (const value of ["", "x".repeat(271), "🌍".repeat(68), "\ud800", "\udfff"])
    expect(qrMatrix(value)).toBeNull();
  expect(qrMatrix("🌍".repeat(67))).not.toBeNull();
});
