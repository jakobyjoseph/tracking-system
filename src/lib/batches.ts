import { ANCHOR_BATCH, batchInfo, type PullMode } from "./schedule";
import type { Batch } from "./data";

export function effectiveMode(n: number, overrides: Batch[] | undefined): PullMode {
  const o = overrides?.find((b) => b.number === n);
  if (o) return o.pull_mode as PullMode;
  return n >= ANCHOR_BATCH ? "supply" : "none";
}
export function batchWithMode(n: number, overrides: Batch[] | undefined) {
  return { ...batchInfo(n, effectiveMode(n, overrides)), note: overrides?.find((b) => b.number === n)?.notes ?? null };
}
