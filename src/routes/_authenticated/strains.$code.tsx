import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, Stat, Loading, Empty } from "@/components/app/ui-bits";
import { useStrains, useMothers, useCutLogs, useEnvReadings, useStrainNotes, useWrite, useProfileName } from "@/lib/data";
import { today } from "@/lib/schedule";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/strains/$code")({
  head: () => ({ meta: [{ title: "Strain profile · Mother Rotation" }, { name: "description", content: "Strain profile" }, { property: "og:title", content: "Strain profile" }, { property: "og:description", content: "Strain profile" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: StrainPage,
});

function StrainPage() {
  const { code } = Route.useParams();
  const { data: strains, isLoading } = useStrains();
  const { data: mothers } = useMothers();
  const { data: cuts } = useCutLogs();
  const { data: env } = useEnvReadings();
  const { data: notes } = useStrainNotes();
  const who = useProfileName();
  const update = useWrite("strains", "update", "Settings saved");
  const addNote = useWrite("strain_notes", "insert", "Note added");
  const [note, setNote] = useState("");
  const s = strains?.find((x) => x.code === code);
  const [cfg, setCfg] = useState<Record<string, string> | null>(null);
  if (isLoading) return <Loading />;
  if (!s) return <Empty>Strain not found. <Link to="/strains" className="text-primary underline">Back</Link></Empty>;
  const c = cfg ?? { cube_days: String(s.cube_days), pot_days: String(s.pot_days), mothers_per_pull: String(s.mothers_per_pull), trays_per_batch: String(s.trays_per_batch) };
  const moms = mothers?.filter((m) => m.strain_id === s.id) ?? [];
  const ids = new Set(moms.map((m) => m.id));
  const myCuts = cuts?.filter((x) => ids.has(x.mother_id)) ?? [];
  const perMom = moms.length ? Math.round(myCuts.reduce((a, x) => a + x.cuts, 0) / moms.length) : 0;
  const health = moms.filter((m) => m.health); const avgH = health.length ? (health.reduce((a, m) => a + (m.health ?? 0), 0) / health.length).toFixed(1) : "—";
  const readings = (env ?? []).filter((r) => r.strain_id === s.id).slice().reverse().map((r) => ({ date: shortDate(r.reading_date), vpd: r.vpd, leaf: r.leaf_temp }));
  return (
    <div className="grid gap-6">
      <PageHeader title={s.code} sub={`Set ${s.set_number} · target ${s.trays_per_batch * s.clones_per_tray} clones per batch`} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Mothers tracked" value={moms.length} />
        <Stat label="Avg cuts / mom" value={perMom} hint={`Need ${Math.ceil((s.trays_per_batch * s.clones_per_tray) / s.mothers_per_pull)}`} tone={moms.length ? (perMom * s.mothers_per_pull >= s.trays_per_batch * s.clones_per_tray ? "ok" : "warn") : undefined} />
        <Stat label="Avg health" value={avgH} />
        <Stat label="Readings" value={readings.length} />
      </div>
      <section className="rounded-lg border bg-card p-4">
        <h2 className="font-semibold">Clone room readings</h2>
        {readings.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No readings yet. Add them on the Tests page.</p> : (
          <div className="mt-3 h-64"><ResponsiveContainer><LineChart data={readings}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="date" fontSize={11} /><YAxis yAxisId="l" fontSize={11} /><YAxis yAxisId="r" orientation="right" fontSize={11} /><Tooltip /><Line yAxisId="l" dataKey="vpd" name="VPD" stroke="var(--chart-1)" /><Line yAxisId="r" dataKey="leaf" name="Leaf °F" stroke="var(--chart-2)" /></LineChart></ResponsiveContainer></div>
        )}
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold">Schedule settings</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {([["cube_days", "Days in cube"], ["pot_days", "Days in pot"], ["mothers_per_pull", "Moms per pull"], ["trays_per_batch", "Trays per batch"]] as const).map(([k, l]) => (
              <div key={k} className="grid gap-1"><Label htmlFor={k}>{l}</Label><Input id={k} type="number" value={c[k]} onChange={(e) => setCfg({ ...c, [k]: e.target.value })} /></div>
            ))}
            <Button size="sm" className="col-span-2" onClick={() => update.mutate({ id: s.id, values: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Number(v)])) })}>Save settings</Button>
          </div>
        </section>
        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold">Learnings</h2>
          <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); await addNote.mutateAsync({ values: { strain_id: s.id, note, note_date: today() } }); setNote(""); }}>
            <Input aria-label="New note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you notice?" required /><Button size="sm" type="submit">Add</Button>
          </form>
          <ul className="mt-3 divide-y text-sm">{notes?.filter((n) => n.strain_id === s.id).map((n) => <li key={n.id} className="py-2"><span className="text-xs text-muted-foreground">{shortDate(n.note_date)} · {who(n.created_by)}</span><p>{n.note}</p></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
