import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stat, Pill, Loading, Empty } from "@/components/app/ui-bits";
import { MotherForm } from "@/components/app/MotherForm";
import { clean, locationLabel, stageLabel, useCutLogs, useMotherLogs, useMothers, useProfileName, useStrains, useWrite } from "@/lib/data";
import { batchInfo, projectMother, readyForBatch, today } from "@/lib/schedule";
import { longDate, shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/mothers/$id")({
  head: () => ({ meta: [{ title: "Mother · Mother Rotation" }, { name: "description", content: "Mother details, cuts and health log." }, { property: "og:title", content: "Mother details" }, { property: "og:description", content: "Mother details, cuts and health log." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: MotherPage,
});

function MotherPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: mothers, isLoading } = useMothers();
  const { data: strains } = useStrains();
  const { data: cuts } = useCutLogs();
  const { data: logs } = useMotherLogs();
  const who = useProfileName();
  const update = useWrite("mothers", "update");
  const del = useWrite("mothers", "delete", "Mother deleted");
  const addCut = useWrite("cut_logs", "insert", "Cuts logged");
  const addLog = useWrite("mother_logs", "insert", "Note added");
  const [cut, setCut] = useState({ log_date: today(), cuts: "", for_batch: "", notes: "" });
  const [log, setLog] = useState({ log_date: today(), health: "", note: "" });

  if (isLoading) return <Loading />;
  const m = mothers?.find((x) => x.id === id);
  if (!m) return <Empty>This mother was not found. <Link to="/mothers" className="text-primary underline">Back to mothers</Link></Empty>;
  const s = strains?.find((x) => x.id === m.strain_id);
  const p = s ? projectMother(m, s) : null;
  const myCuts = cuts?.filter((c) => c.mother_id === m.id) ?? [];
  const myLogs = logs?.filter((c) => c.mother_id === m.id) ?? [];
  const total = myCuts.reduce((a, c) => a + c.cuts, 0);
  const ready = p && m.supplies_batch ? readyForBatch(p, m.supplies_batch) : null;

  return (
    <div className="grid gap-6">
      <Link to="/mothers" className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Mothers</Link>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-mono text-2xl font-bold">{m.label}</h1>
          <p className="text-sm text-muted-foreground">{s && <Link to="/strains/$code" params={{ code: s.code }} className="text-primary underline-offset-2 hover:underline">{s.code}</Link>} · {stageLabel(m.stage)} · {locationLabel(m.location)} · added by {who(m.created_by)}</p>
        </div>
        <MotherForm mother={m} trigger={<Button variant="outline" size="sm">Edit</Button>} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Age" value={`${p?.ageDays ?? "—"}d`} hint={m.clone_date ? `Day 1 ${shortDate(m.clone_date)}` : undefined} />
        <Stat label="Days in cube" value={p?.daysInCube ?? "—"} hint={`Target ${s?.cube_days ?? 42}`} tone={p?.overdueForPot ? "warn" : undefined} />
        <Stat label="Pot up" value={shortDate(p?.potUp)} hint={m.potted_date ? "Done" : "Projected"} />
        <Stat label="Cut down" value={shortDate(p?.cutDown)} hint={`${s?.pot_days ?? 21} days in pot`} tone={p?.pastCutDown ? "warn" : undefined} />
      </div>

      {m.supplies_batch && (
        <div className="rounded-lg border bg-card p-4 text-sm">
          Supplies <b className="font-mono">B{m.supplies_batch}</b>, cloning {longDate(batchInfo(m.supplies_batch).cloneStart)}.{" "}
          {ready === "ready" && <Pill tone="ok">Production window lines up</Pill>}
          {ready === "late" && <Pill tone="warn">Won't be potted long enough by then</Pill>}
          {ready === "early" && <Pill tone="warn">Past cut-down before that batch</Pill>}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {m.stage === "cube" && <Button size="sm" onClick={() => update.mutate({ id: m.id, values: { stage: "potted", potted_date: today(), location: "mom_room" } })}>Mark potted today</Button>}
        {m.stage !== "ended" && <Button size="sm" variant="outline" onClick={() => update.mutate({ id: m.id, values: { stage: "ended", ended_date: today(), end_reason: "Cut down" } })}>Mark cut down today</Button>}
        <Button size="sm" variant="ghost" className="text-destructive" onClick={async () => { if (confirm("Delete this mother and her logs?")) { await del.mutateAsync({ id: m.id }); navigate({ to: "/mothers" }); } }}>Delete</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold">Cuts <span className="font-mono text-primary">{total}</span></h2>
          <form className="mt-3 grid grid-cols-2 gap-2" onSubmit={async (e) => { e.preventDefault(); await addCut.mutateAsync({ values: clean({ ...cut, mother_id: m.id, cuts: Number(cut.cuts), for_batch: cut.for_batch ? Number(cut.for_batch) : (m.supplies_batch ?? "") }) }); setCut({ ...cut, cuts: "", notes: "" }); }}>
            <div className="grid gap-1"><Label htmlFor="c-date">Date</Label><Input id="c-date" type="date" value={cut.log_date} onChange={(e) => setCut({ ...cut, log_date: e.target.value })} /></div>
            <div className="grid gap-1"><Label htmlFor="c-n">Cuts taken</Label><Input id="c-n" type="number" min={0} required value={cut.cuts} onChange={(e) => setCut({ ...cut, cuts: e.target.value })} /></div>
            <div className="grid gap-1"><Label htmlFor="c-b">For batch</Label><Input id="c-b" type="number" placeholder={m.supplies_batch?.toString() ?? ""} value={cut.for_batch} onChange={(e) => setCut({ ...cut, for_batch: e.target.value })} /></div>
            <div className="grid gap-1"><Label htmlFor="c-notes">Notes</Label><Input id="c-notes" value={cut.notes} onChange={(e) => setCut({ ...cut, notes: e.target.value })} /></div>
            <Button type="submit" size="sm" className="col-span-2">Log cuts</Button>
          </form>
          <ul className="mt-4 divide-y text-sm">
            {myCuts.map((c) => <li key={c.id} className="flex justify-between gap-2 py-2"><span>{shortDate(c.log_date)} {c.for_batch && <span className="text-muted-foreground">→ B{c.for_batch}</span>} {c.notes && <span className="text-muted-foreground">· {c.notes}</span>}</span><span className="font-mono font-semibold">{c.cuts}</span></li>)}
          </ul>
        </section>
        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold">Health & notes</h2>
          <form className="mt-3 grid grid-cols-2 gap-2" onSubmit={async (e) => { e.preventDefault(); const h = log.health ? Number(log.health) : null; await addLog.mutateAsync({ values: clean({ ...log, mother_id: m.id, health: h ?? "" }) }); if (h) update.mutate({ id: m.id, values: { health: h } }); setLog({ ...log, health: "", note: "" }); }}>
            <div className="grid gap-1"><Label htmlFor="l-date">Date</Label><Input id="l-date" type="date" value={log.log_date} onChange={(e) => setLog({ ...log, log_date: e.target.value })} /></div>
            <div className="grid gap-1"><Label htmlFor="l-h">Health (1–5)</Label><Input id="l-h" type="number" min={1} max={5} value={log.health} onChange={(e) => setLog({ ...log, health: e.target.value })} /></div>
            <div className="col-span-2 grid gap-1"><Label htmlFor="l-note">Note</Label><Input id="l-note" value={log.note} onChange={(e) => setLog({ ...log, note: e.target.value })} placeholder="Node spacing, pests, color…" /></div>
            <Button type="submit" size="sm" className="col-span-2">Add entry</Button>
          </form>
          <ul className="mt-4 divide-y text-sm">
            {myLogs.map((l) => <li key={l.id} className="py-2"><span className="text-muted-foreground">{shortDate(l.log_date)} · {who(l.created_by)}</span>{l.health && <Pill tone={l.health <= 2 ? "danger" : "muted"}>{l.health}/5</Pill>}<p>{l.note}</p></li>)}
          </ul>
          {m.notes && <p className="mt-3 rounded bg-muted p-2 text-sm">{m.notes}</p>}
        </section>
      </div>
    </div>
  );
}
