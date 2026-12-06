export const DEFAULT_MOTHER_LOCATION = "clone_room";
export const POTTED_LOCATIONS = ["mom_room", "vrms"] as const;

const NEXT_LOCATIONS: Record<string, readonly string[]> = {
  clone_room: ["veg"],
  veg: ["table_6", "genetics"],
  table_6: POTTED_LOCATIONS,
  genetics: POTTED_LOCATIONS,
};

/** Moving changes location only; it never advances a mother stage. */
export function nextLocations(location: string): readonly string[] {
  return NEXT_LOCATIONS[location] ?? [];
}

export type LocationOption = { value: string; label: string };
export type CustomLocationName = { id: string; name: string };
export const customLocationValue = (id: string) => `custom:${id}`;

export function orderedLocations(builtins: readonly LocationOption[], custom: readonly CustomLocationName[]): LocationOption[] {
  const extras = [...custom].sort((a, b) => a.name.localeCompare(b.name));
  return [
    ...builtins.filter((l) => l.value !== "other"),
    ...extras.map((l) => ({ value: customLocationValue(l.id), label: l.name })),
    ...builtins.filter((l) => l.value === "other"),
  ];
}

export function resolvedLocationLabel(value: string, builtins: readonly LocationOption[], custom: readonly CustomLocationName[]): string {
  return builtins.find((l) => l.value === value)?.label
    ?? custom.find((l) => customLocationValue(l.id) === value)?.name
    ?? value;
}