import { describe, expect, it } from "vitest";
import { activeCloneBatch, batchInfo, batchPhase, batchForDate, projectMother, quotaTarget, readyForBatch, setForBatch } from "@/lib/schedule";

describe("batch rotation", () => {
  it("rotates sets with B246 in Set 2 and B250 in Set 3", () => {
    expect(setForBatch(246)).toBe(2);
    expect(setForBatch(247)).toBe(3);
    expect(setForBatch(248)).toBe(1);
    expect(setForBatch(249)).toBe(2);
    expect(setForBatch(250)).toBe(3);
  });
  it("keeps the twelve-batch supply offset on the corrected dates", () => {
    const b = batchInfo(246);
    expect(b.vegFlip).toBe("2026-12-16");
    expect(b.suppliesBatch).toBe(258);
    expect(batchInfo(247).suppliesBatch).toBe(259);
  });
  it("B250 starts Wednesday December 2 with Friday December 4 as day 1", () => {
    expect(batchInfo(250).cloneStart).toBe("2026-12-02");
    expect(batchInfo(250).day1).toBe("2026-12-04");
    expect(batchForDate("2026-12-02")).toBe(250);
    expect(batchForDate("2026-12-08")).toBe(250);
    expect(batchForDate("2026-12-09")).toBe(251);
  });
  it("observe-only batches supply nothing", () => {
    expect(batchInfo(248, "observe").suppliesBatch).toBeNull();
  });
  it("transplant is day 25 counting Friday as day 1, cloning starts Wednesday", () => {
    const b = batchInfo(246);
    expect(b.cloneStart).toBe("2026-11-04");
    expect(b.transplant).toBe("2026-11-30");
    expect(batchForDate("2026-11-04")).toBe(246);
    expect(batchForDate("2026-11-11")).toBe(247);
  });
  it("rolls over to the next batch on the Sunday before its clone Wednesday", () => {
    expect(activeCloneBatch("2026-12-05")).toBe(250);
    expect(activeCloneBatch("2026-12-06")).toBe(251);
    expect(activeCloneBatch("2026-12-12")).toBe(251);
    expect(activeCloneBatch("2026-12-13")).toBe(252);
  });
});

describe("batch phase", () => {
  const b = batchInfo(246);
  it("is upcoming before cloning starts", () => {
    expect(batchPhase(b, "2026-11-03")).toEqual({ phase: "upcoming", day: null });
  });
  it("is in clone from Wednesday, counting Friday as day 1", () => {
    expect(batchPhase(b, "2026-11-04")).toEqual({ phase: "clone", day: null });
    expect(batchPhase(b, "2026-11-06")).toEqual({ phase: "clone", day: 1 });
    expect(batchPhase(b, "2026-11-29")).toEqual({ phase: "clone", day: 24 });
  });
  it("is in veg from transplant day through the flip date", () => {
    expect(batchPhase(b, "2026-11-30")).toEqual({ phase: "veg", day: 1 });
    expect(batchPhase(b, "2026-12-15")).toEqual({ phase: "veg", day: 16 });
    expect(batchPhase(b, "2026-12-16")).toEqual({ phase: "veg", day: 17 });
  });
  it("is in flower from the day after the flip date", () => {
    expect(batchPhase(b, "2026-12-17")).toEqual({ phase: "flower", day: 1 });
  });
  it("B245 flips on December 9 and is still veg that day, flower from December 10", () => {
    const b245 = batchInfo(245);
    expect(b245.vegFlip).toBe("2026-12-09");
    expect(batchPhase(b245, "2026-12-09")).toEqual({ phase: "veg", day: 17 });
    expect(batchPhase(b245, "2026-12-10")).toEqual({ phase: "flower", day: 1 });
  });
});

describe("mother projections", () => {
  const timing = { cube_days: 42, pot_days: 21 };
  it("pots up 42 days after selection and is cut down 3 weeks later", () => {
    const p = projectMother(
      { stage: "cube", clone_date: "2026-10-30", selected_date: "2026-11-23", potted_date: null, ended_date: null },
      timing,
      "2026-12-01",
    );
    expect(p.potUp).toBe("2027-01-04");
    expect(p.cutDown).toBe("2027-01-25");
    expect(p.ageDays).toBe(33);
    expect(p.overdueForPot).toBe(false);
  });
  it("flags mothers still in cube past their pot-up date", () => {
    const p = projectMother(
      { stage: "cube", clone_date: null, selected_date: "2026-11-01", potted_date: null, ended_date: null },
      timing,
      "2026-12-20",
    );
    expect(p.overdueForPot).toBe(true);
  });
  it("judges readiness against the supplied batch's clone day", () => {
    const p = projectMother(
      { stage: "potted", clone_date: null, selected_date: null, potted_date: "2027-01-10", ended_date: null },
      timing,
    );
    expect(readyForBatch(p, 257)).toBe("ready"); // clones 2027-01-20
    expect(readyForBatch(p, 255)).toBe("late");
  });
  it("6 trays of 35 is a 210 clone quota", () => {
    expect(quotaTarget(6, 35)).toBe(210);
  });
});
