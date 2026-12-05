import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { toast } from "sonner";

type T = Database["public"]["Tables"];
export type Strain = T["strains"]["Row"];
export type Batch = T["batches"]["Row"];
export type Mother = T["mothers"]["Row"];
export type CutLog = T["cut_logs"]["Row"];
export type MotherLog = T["mother_logs"]["Row"];
export type EnvReading = T["env_readings"]["Row"];
export type StrainNote = T["strain_notes"]["Row"];
export type Profile = T["profiles"]["Row"];
export type TableName = "strains" | "batches" | "mothers" | "cut_logs" | "mother_logs" | "env_readings" | "strain_notes";

function useTable<R>(table: TableName | "profiles", order: string, ascending = true) {
  return useQuery({
    queryKey: [table],
    queryFn: async () => {
      const { data, error } = await supabase.from(table).select("*").order(order, { ascending });
      if (error) throw error;
      return (data ?? []) as R[];
    },
  });
}

export const useStrains = () => useTable<Strain>("strains", "sort_order");
export const useBatches = () => useTable<Batch>("batches", "number");
export const useMothers = () => useTable<Mother>("mothers", "created_at", false);
export const useCutLogs = () => useTable<CutLog>("cut_logs", "log_date", false);
export const useMotherLogs = () => useTable<MotherLog>("mother_logs", "log_date", false);
export const useEnvReadings = () => useTable<EnvReading>("env_readings", "reading_date", false);
export const useStrainNotes = () => useTable<StrainNote>("strain_notes", "note_date", false);
export const useProfiles = () => useTable<Profile>("profiles", "created_at");

export function useProfileName() {
  const { data } = useProfiles();
  return (id: string | null) => data?.find((p) => p.id === id)?.display_name ?? "—";
}

type Op = "insert" | "update" | "delete" | "upsert";
export function useWrite(table: TableName, op: Op, success?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id?: string; values?: Record<string, unknown> }) => {
      const q = supabase.from(table);
      let res;
      if (op === "insert") res = await q.insert(vars.values as never);
      else if (op === "upsert") res = await q.upsert(vars.values as never, { onConflict: "number" });
      else {
        if (!vars.id) throw new Error("Choose a record to update or delete.");
        res = op === "update" ? await q.update(vars.values as never).eq("id", vars.id) : await q.delete().eq("id", vars.id);
      }
      if (res.error) throw res.error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [table] });
      if (success) toast.success(success);
    },
    onError: (e: Error) => toast.error(e.message || "Couldn't save"),
  });
}

/** Reductions end chosen active mothers without deleting their cuts or health history. */
export function useReduceBatchMothers() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ batch, ids, date }: { batch: number; ids: string[]; date: string }) => {
      if (!ids.length) throw new Error("Select mothers to end.");
      const { error } = await supabase.from("mothers")
        .update({ stage: "ended", ended_date: date, end_reason: "Reduced batch mother count" })
        .eq("source_batch", batch).neq("stage", "ended").in("id", ids);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mothers"] }); toast.success("Mother count reduced; history kept"); },
    onError: (e: Error) => toast.error(e.message || "Couldn't reduce mother count"),
  });
}

export const STAGES = [
  { value: "cube", label: "In cube" },
  { value: "potted", label: "Potted (cloning mom)" },
  { value: "ended", label: "Cut down / killed" },
] as const;
export const LOCATIONS = [
  { value: "genetics", label: "Genetics" },
  { value: "veg", label: "Veg room" },
  { value: "mom_room", label: "Mom storage" },
  { value: "clone_room", label: "Clone room" },
  { value: "other", label: "Other" },
] as const;
export const stageLabel = (v: string) => STAGES.find((s) => s.value === v)?.label ?? v;
export const locationLabel = (v: string) => LOCATIONS.find((s) => s.value === v)?.label ?? v;

/** Empty strings become null, numeric strings stay as given for numeric columns. */
export function clean(values: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) out[k] = v === "" ? null : v;
  return out;
}
