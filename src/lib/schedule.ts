// Pure schedule math for the mother rotation. All dates are local "YYYY-MM-DD" strings.

export const ANCHOR_BATCH = 246;
export const ANCHOR_SET = 2;
/** Day 1 (Friday) in the clone room for the anchor batch. */
export const ANCHOR_DAY1 = "2026-11-06";
/** Mothers pulled from batch N supply clones for batch N + SUPPLY_OFFSET. */
export const SUPPLY_OFFSET = 12;
export const TRANSPLANT_DAY = 25;
export const VEG_DAYS = 16;
export const POT_SPOTS = 50;

export function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}
export function fmt(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function addDays(s: string, days: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + days);
  return fmt(d);
}
export function diffDays(a: string, b: string): number {
  return Math.round((parseDate(a).getTime() - parseDate(b).getTime()) / 86400000);
}
export function today(): string {
  return fmt(new Date());
}

export type PullMode = "supply" | "observe" | "none";

export interface BatchInfo {
  number: number;
  set: 1 | 2 | 3;
  cloneStart: string; // Wednesday
  day1: string; // Friday
  transplant: string; // day 25
  vegFlip: string;
  suppliesBatch: number | null;
  pullMode: PullMode;
}

export function setForBatch(n: number): 1 | 2 | 3 {
  const r = (((n - ANCHOR_BATCH) % 3) + 3) % 3;
  return ((r + ANCHOR_SET - 1) % 3 + 1) as 1 | 2 | 3;
}

export function batchInfo(n: number, pullMode: PullMode = "supply"): BatchInfo {
  const day1 = addDays(ANCHOR_DAY1, 7 * (n - ANCHOR_BATCH));
  const transplant = addDays(day1, TRANSPLANT_DAY - 1);
  return {
    number: n,
    set: setForBatch(n),
    cloneStart: addDays(day1, -2),
    day1,
    transplant,
    vegFlip: addDays(transplant, VEG_DAYS),
    suppliesBatch: pullMode === "supply" && n >= ANCHOR_BATCH ? n + SUPPLY_OFFSET : null,
    pullMode,
  };
}

/** Batch whose clone week contains the given date. */
export function batchForDate(date: string): number {
  const start = addDays(ANCHOR_DAY1, -2);
  return ANCHOR_BATCH + Math.floor(diffDays(date, start) / 7);
}

/**
 * Batch the team is working on. A batch becomes "this week" on the Sunday
 * before its clone Wednesday, so look 3 days ahead of the given date.
 */
export function activeCloneBatch(date: string = today()): number {
  return batchForDate(addDays(date, 3));
}

export type BatchPhaseName = "upcoming" | "clone" | "veg" | "flower";
export interface BatchPhase {
  phase: BatchPhaseName;
  day: number | null;
}

/** Where a batch is in its life on a given date, from its existing dates only. */
export function batchPhase(b: BatchInfo, on: string = today()): BatchPhase {
  if (on < b.cloneStart) return { phase: "upcoming", day: null };
  if (on < b.transplant) return { phase: "clone", day: on >= b.day1 ? diffDays(on, b.day1) + 1 : null };
  // The flip date itself still counts as veg; flower starts the day after.
  if (on <= b.vegFlip) return { phase: "veg", day: diffDays(on, b.transplant) + 1 };
  return { phase: "flower", day: diffDays(on, b.vegFlip) };
}

export interface StrainTiming {
  cube_days: number;
  pot_days: number;
}
export interface MotherDates {
  stage: string;
  clone_date: string | null;
  selected_date: string | null;
  potted_date: string | null;
  ended_date: string | null;
}

export interface MotherProjection {
  ageDays: number | null;
  daysInCube: number | null;
  potUp: string | null;
  cutDown: string | null;
  overdueForPot: boolean;
  pastCutDown: boolean;
}

export function projectMother(m: MotherDates, s: StrainTiming, on: string = today()): MotherProjection {
  const end = m.ended_date ?? on;
  const potUp = m.potted_date ?? (m.selected_date ? addDays(m.selected_date, s.cube_days) : null);
  const cutDown = potUp ? addDays(potUp, s.pot_days) : null;
  const active = m.stage !== "ended";
  return {
    ageDays: m.clone_date ? diffDays(end, m.clone_date) + 1 : null,
    daysInCube: m.selected_date ? diffDays(m.potted_date ?? end, m.selected_date) : null,
    potUp,
    cutDown,
    overdueForPot: active && m.stage === "cube" && !!potUp && on > potUp,
    pastCutDown: active && m.stage === "potted" && !!cutDown && on > cutDown,
  };
}

/** Is a mother's production window open on the day her target batch is cloned? */
export function readyForBatch(p: MotherProjection, batch: number): "early" | "ready" | "late" | null {
  if (!p.potUp || !p.cutDown) return null;
  const need = batchInfo(batch).cloneStart;
  if (need < p.potUp) return "late";
  if (need > p.cutDown) return "early";
  return "ready";
}

export function quotaTarget(trays: number, clonesPerTray: number): number {
  return trays * clonesPerTray;
}
