import { describe, expect, it } from "vitest";
import { LOCATIONS, locationLabel } from "@/lib/data";
import { DEFAULT_MOTHER_LOCATION, nextLocations, orderedLocations, POTTED_LOCATIONS } from "@/lib/location-rules";
import { buildMotherPull } from "@/lib/mother-pulls";
import { batchInfo } from "@/lib/schedule";

describe("mother location rules", () => {
  it("keeps the requested built-in values and labels in order", () => {
    expect(LOCATIONS).toEqual([
      { value: "clone_room", label: "Clone Room" },
      { value: "veg", label: "Veg Room" },
      { value: "table_6", label: "Table 6" },
      { value: "vrms", label: "VRMS" },
      { value: "genetics", label: "Genetics" },
      { value: "mom_room", label: "Mom Room" },
      { value: "other", label: "Other" },
    ]);
  });
  it("places shared custom locations before Other and resolves their labels", () => {
    const custom = [{ id: "room-1", name: "Quarantine" }];
    expect(orderedLocations(LOCATIONS, custom).slice(-2)).toEqual([
      { value: "custom:room-1", label: "Quarantine" }, { value: "other", label: "Other" },
    ]);
    expect(locationLabel("custom:room-1", custom)).toBe("Quarantine");
    expect(locationLabel("veg", custom)).toBe("Veg Room");
  });
  it("defaults new mothers and new pulls to Veg Room and starts pulls at transplant", () => {
    const batch = batchInfo(250);
    expect(DEFAULT_MOTHER_LOCATION).toBe("veg");
    expect(buildMotherPull(batch, [{ id: "jj", code: "JJ" }], { jj: 1 }, [], batch.transplant)[0]).toMatchObject({ location: "veg", selected_date: batch.transplant });
  });
  it("offers only Veg Room from Clone Room", () => { expect(nextLocations("clone_room")).toEqual(["veg"]); });
  it("offers Table 6 or Genetics from Veg Room", () => { expect(nextLocations("veg")).toEqual(["table_6", "genetics"]); });
  it("offers Mom Room or VRMS from Table 6", () => { expect(nextLocations("table_6")).toEqual(["mom_room", "vrms"]); });
  it("offers Mom Room or VRMS from Genetics", () => { expect(nextLocations("genetics")).toEqual(["mom_room", "vrms"]); });
  it("offers no further automatic moves from final or custom locations", () => {
    expect(nextLocations("mom_room")).toEqual([]);
    expect(nextLocations("vrms")).toEqual([]);
    expect(nextLocations("other")).toEqual([]);
    expect(nextLocations("custom:room-1")).toEqual([]);
  });
  it("offers both Mom Room and VRMS when marking potted", () => { expect(POTTED_LOCATIONS).toEqual(["mom_room", "vrms"]); });
});