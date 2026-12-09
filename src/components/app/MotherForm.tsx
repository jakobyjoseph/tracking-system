import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { STAGES, clean, useStrains, useWrite, type Mother } from "@/lib/data";
import { batchInfo, SUPPLY_OFFSET, today } from "@/lib/schedule";
import { DEFAULT_MOTHER_LOCATION } from "@/lib/location-rules";
import { LocationSelect } from "./LocationSelect";

const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";

export function MotherForm({ mother, trigger }: { mother?: Mother; trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { data: strains } = useStrains();
  const insert = useWrite("mothers", "insert", "Mother added");
  const update = useWrite("mothers", "update", "Mother updated");
  const [f, setF] = useState(() => ({
    label: mother?.label ?? "",
    strain_id: mother?.strain_id ?? "",
    source_batch: mother?.source_batch?.toString() ?? "",
    supplies_batch: mother?.supplies_batch?.toString() ?? "",
    stage: mother?.stage ?? "cube",
    location: mother?.location ?? DEFAULT_MOTHER_LOCATION,
    clone_date: mother?.clone_date ?? "",
    selected_date: mother?.selected_date ?? today(),
    potted_date: mother?.potted_date ?? "",
    ended_date: mother?.ended_date ?? "",
    end_reason: mother?.end_reason ?? "",
    health: mother?.health?.toString() ?? "",
    notes: mother?.notes ?? "",
  }));
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  function onSourceBatch(v: string) {
    const n = Number(v);
    setF((p) => ({
      ...p,
      source_batch: v,
      ...(n > 0 && !mother ? { clone_date: batchInfo(n).day1, supplies_batch: String(n + SUPPLY_OFFSET) } : {}),
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const values = clean({
      ...f,
      source_batch: f.source_batch ? Number(f.source_batch) : "",
      supplies_batch: f.supplies_batch ? Number(f.supplies_batch) : "",
      health: f.health ? Number(f.health) : "",
    });
    if (mother) await update.mutateAsync({ id: mother.id, values });
    else await insert.mutateAsync({ values });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{mother ? "Edit mother" : "Add mother"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          <div className="col-span-2 grid gap-1.5 sm:col-span-1">
            <Label htmlFor="m-strain">Strain</Label>
            <select id="m-strain" className={sel} value={f.strain_id} onChange={(e) => set("strain_id", e.target.value)} required>
              <option value="">Choose…</option>
              {strains?.map((s) => <option key={s.id} value={s.id}>{s.code} (Set {s.set_number})</option>)}
            </select>
          </div>
          <div className="col-span-2 grid gap-1.5 sm:col-span-1">
            <Label htmlFor="m-label">Tag / label</Label>
            <Input id="m-label" value={f.label} onChange={(e) => set("label", e.target.value)} placeholder="SC-246-A" required />
          </div>
          <div className="grid gap-1.5"><Label htmlFor="m-src">Pulled from batch</Label><Input id="m-src" type="number" value={f.source_batch} onChange={(e) => onSourceBatch(e.target.value)} placeholder="246" /></div>
          <div className="grid gap-1.5"><Label htmlFor="m-sup">Supplies batch</Label><Input id="m-sup" type="number" value={f.supplies_batch} onChange={(e) => set("supplies_batch", e.target.value)} placeholder="258" /></div>
          <div className="grid gap-1.5"><Label htmlFor="m-stage">Stage</Label>
            <select id="m-stage" className={sel} value={f.stage} onChange={(e) => set("stage", e.target.value)}>{STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
          <div className="grid gap-1.5"><Label htmlFor="m-loc">Location</Label>
            <LocationSelect id="m-loc" className={sel} value={f.location} onChange={(value) => set("location", value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="m-clone">Clone day 1</Label><Input id="m-clone" type="date" value={f.clone_date} onChange={(e) => set("clone_date", e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="m-sel">Selected (into cube)</Label><Input id="m-sel" type="date" value={f.selected_date} onChange={(e) => set("selected_date", e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="m-pot">Potted up</Label><Input id="m-pot" type="date" value={f.potted_date} onChange={(e) => set("potted_date", e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="m-health">Health (1–5)</Label><Input id="m-health" type="number" min={1} max={5} value={f.health} onChange={(e) => set("health", e.target.value)} /></div>
          {f.stage === "ended" && (
            <>
              <div className="grid gap-1.5"><Label htmlFor="m-end">Ended on</Label><Input id="m-end" type="date" value={f.ended_date} onChange={(e) => set("ended_date", e.target.value)} /></div>
              <div className="grid gap-1.5"><Label htmlFor="m-why">Reason</Label><Input id="m-why" value={f.end_reason} onChange={(e) => set("end_reason", e.target.value)} placeholder="Cut down after cloning" /></div>
            </>
          )}
          <div className="col-span-2 grid gap-1.5"><Label htmlFor="m-notes">Notes</Label><Textarea id="m-notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} /></div>
          <Button type="submit" className="col-span-2" disabled={insert.isPending || update.isPending}>Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
