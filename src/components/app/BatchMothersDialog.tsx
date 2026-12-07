import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useReduceBatchMothers, useWrite, type Mother, type Strain } from "@/lib/data";
import { buildMotherPull } from "@/lib/mother-pulls";
import { today, type BatchInfo } from "@/lib/schedule";
import { toast } from "sonner";

export function BatchMothersDialog({ batch, strains, mothers, loading }: { batch: BatchInfo; strains: Strain[]; mothers: Mother[]; loading: boolean }) {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const insert = useWrite("mothers", "insert", "Mothers added");
  const reduce = useReduceBatchMothers();
  const active = mothers.filter((m) => m.source_batch === batch.number && m.stage !== "ended");
  const ended = mothers.filter((m) => m.source_batch === batch.number && m.stage === "ended");
  const pending = insert.isPending || reduce.isPending;
  const quantity = (id: string) => counts[id] ?? "0";
  const valid = strains.every((s) => quantity(s.id) !== "" && Number.isSafeInteger(Number(quantity(s.id))) && Number(quantity(s.id)) >= 0);
  const total = strains.reduce((sum, s) => sum + Number(quantity(s.id)), 0);

  function changeOpen(value: boolean) {
    if (pending) return;
    if (value) {
      setCounts(Object.fromEntries(strains.map((s) => [s.id, active.length ? "0" : String(s.mothers_per_pull)])));
      setSelected([]);
    }
    setOpen(value);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || total <= 0 || batch.pullMode === "none") return;
    try {
      const fresh = Object.fromEntries(strains.map((s) => [s.id, Number(quantity(s.id))]));
      const values = buildMotherPull(batch, strains, fresh, mothers, batch.transplant);
      await insert.mutateAsync({ values: values as unknown as Record<string, unknown> });
      setCounts(Object.fromEntries(strains.map((s) => [s.id, "0"])));
    } catch (error) {
      if (!insert.isError) toast.error(error instanceof Error ? error.message : "Couldn't add mothers");
    }
  }

  async function endSelected() {
    try {
      await reduce.mutateAsync({ batch: batch.number, ids: selected, date: today() });
      setSelected([]);
    } catch { /* The mutation displays the error and keeps the selection for retry. */ }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={active.length ? "outline" : "default"} disabled={loading}>
          {active.length || ended.length ? "Manage moms" : "Pull moms"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto" aria-describedby="batch-moms-description">
        <DialogHeader>
          <DialogTitle>Mothers · B{batch.number} · Set {batch.set}</DialogTitle>
          <DialogDescription id="batch-moms-description">{active.length} active · {ended.length} ended{batch.suppliesBatch ? ` · supply B${batch.suppliesBatch}` : ""}</DialogDescription>
        </DialogHeader>
        {batch.pullMode !== "none" && (
          <form onSubmit={add} className="grid gap-3">
            <h3 className="text-sm font-semibold">Add mothers</h3>
            {strains.map((s) => (
              <div key={s.id} className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3">
                <Label htmlFor={`pull-${batch.number}-${s.id}`}>
                  {s.code} <span className="font-normal text-muted-foreground">· {active.filter((m) => m.strain_id === s.id).length} active</span>
                </Label>
                <Input id={`pull-${batch.number}-${s.id}`} aria-label={`Add ${s.code} mothers`} type="number" min={0} step={1} required value={quantity(s.id)} disabled={pending} onChange={(e) => setCounts((prev) => ({ ...prev, [s.id]: e.target.value }))} />
              </div>
            ))}
            <Button type="submit" disabled={pending || loading || !valid || !total}>{insert.isPending ? "Adding…" : `Add ${valid ? total : 0} mothers`}</Button>
          </form>
        )}
        {active.length > 0 && (
          <section className="grid gap-3 border-t pt-4">
            <h3 className="text-sm font-semibold">Reduce active mothers</h3>
            <div className="grid gap-2">
              {active.map((m) => (
                <div key={m.id} className="flex items-center gap-3">
                  <Checkbox id={`end-${m.id}`} disabled={pending} checked={selected.includes(m.id)} onCheckedChange={(checked) => setSelected((prev) => checked === true ? [...prev, m.id] : prev.filter((id) => id !== m.id))} />
                  <Label htmlFor={`end-${m.id}`} className="min-w-0 break-words font-mono text-sm">{m.label}</Label>
                </div>
              ))}
            </div>
            {selected.length > 0 && <p className="text-sm text-muted-foreground">{active.length - selected.length} will remain active. Selected mothers will be marked ended today; their history is kept.</p>}
            <Button variant="destructive" disabled={pending || loading || !selected.length} onClick={endSelected}>{reduce.isPending ? "Reducing…" : `End ${selected.length} selected mothers`}</Button>
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}