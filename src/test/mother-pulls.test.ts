import { describe, expect, it } from "vitest";
import { buildMotherPull } from "@/lib/mother-pulls";
import { batchInfo } from "@/lib/schedule";

describe("exact mother pulls", () => {
  const strains = [{ id: "bd", code: "BD" }, { id: "ps", code: "PS" }];
  it("adds exactly the chosen count per strain, including zero, with the transplant cube date", () => {
    const batch = batchInfo(246);
    const rows = buildMotherPull(batch, strains, { bd: 1, ps: 0 }, [], batch.transplant);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ strain_id: "bd", source_batch: 246, supplies_batch: 255, clone_date: "2026-11-06", selected_date: "2026-11-30" });
  });
  it("adds multiple mothers without reusing existing or ended tags", () => {
    const rows = buildMotherPull(batchInfo(246), strains, { bd: 2 }, [{ label: "BD-246-A", strain_id: "bd", source_batch: 246 }], "2026-12-05");
    expect(rows.map((m) => m.label)).toEqual(["BD-246-B", "BD-246-C"]);
  });
  it("rejects negative and fractional mother counts", () => {
    expect(() => buildMotherPull(batchInfo(246), strains, { bd: -1 }, [], "2026-12-05")).toThrow();
    expect(() => buildMotherPull(batchInfo(246), strains, { bd: 1.5 }, [], "2026-12-05")).toThrow();
  });
  it("observe-only pulls do not get a supply batch", () => {
    expect(buildMotherPull(batchInfo(247, "observe"), strains, { bd: 1 }, [], "2026-12-05")[0]?.supplies_batch).toBeNull();
  });
});