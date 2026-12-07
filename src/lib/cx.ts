import type { CSSProperties } from "react";

export type ClassValue = string | boolean | null | undefined;

export type RkStyle = CSSProperties & Partial<Record<`--rk-${string}`, string>>;

export function cx(...values: readonly ClassValue[]): string {
  let out = "";
  for (const value of values) {
    if (typeof value === "string" && value.length > 0) {
      out = out.length > 0 ? `${out} ${value}` : value;
    }
  }
  return out;
}
