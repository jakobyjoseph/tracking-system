import type { BatchInfo } from "./schedule";
import { DEFAULT_MOTHER_LOCATION } from "./location-rules";

type PullStrain = { id: string; code: string };
type ExistingMother = { label: string; strain_id: string; source_batch: number | null };

/** Counts are additional mothers; reserve every existing tag, including ended mothers. */
export function buildMotherPull(batch: BatchInfo, strains: PullStrain[], counts: Record<string, number>, existing: ExistingMother[], selectedDate: string) {
  const labels = new Set(existing.map((m) => m.label));
  return strains.flatMap((strain) => {
    const count = counts[strain.id] ?? 0;
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Mother counts must be whole numbers of zero or more.");
    let suffix = 0;
    return Array.from({ length: count }, () => {
      let label: string;
      do {
        label = `${strain.code}-${batch.number}-${suffix < 26 ? String.fromCharCode(65 + suffix) : suffix + 1}`;
        suffix++;
      } while (labels.has(label));
      labels.add(label);
      return { label, strain_id: strain.id, source_batch: batch.number, supplies_batch: batch.suppliesBatch, stage: "cube", location: DEFAULT_MOTHER_LOCATION, clone_date: batch.day1, selected_date: selectedDate };
    });
  });
}