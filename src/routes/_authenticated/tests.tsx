import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, Loading, Empty } from "@/components/app/ui-bits";
import { clean, useEnvReadings, useStrains, useWrite, useProfileName } from "@/lib/data";
import { today } from "@/lib/schedule";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/tests")({
  head: () => ({ meta: [{ title: "Clone room tests · Mother Rotation" }, { name: "description", content: "Clone room tests" }, { property: "og:title", content: "Clone room tests" }, { property: "og:description", content: "Clone room tests" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: TestsPage,
});

const fields = [["vpd", "VPD"], ["leaf_temp", "Leaf temp"], ["air_temp", "Air temp"], ["rh", "RH %"], ["runoff_ph", "Runoff pH"], ["runoff_ec", "Runoff EC"], ["runoff_pct", "Runoff %"]] as const;

function TestsPage() {
  const { data: strains } = useStrains();
  const { data: env, isLoading } = useEnvReadings();
  const who = useProfileName();
  const add = useWrite("env_readings", "insert", "Reading saved");
  const blank = { reading_date: today(), strain_id: "", batch_number: "", vpd: "", leaf_temp: "", air_temp: "", rh: "", runoff_ph: "", runoff_ec: "", runoff_pct: "", notes: "" };
  const [f, setF] = useState<Record<string, string>>(blank);
  if (isLoading) return <Loading />;
  return (
    <div className="grid gap-6">
      <PageHeader title="Clone room tests" sub="Readings show on each strain's profile." />
      <form className="grid grid-cols-2 gap-3 rounded-lg border bg-card p-4 md:grid-cols-4" onSubmit={async (e) => { e.preventDefault(); await add.mutateAsync({ values: clean(f) }); setF({ ...blank, reading_date: f["reading_date"] ?? today(), strain_id: f["strain_id"] ?? "" }); }}>
        <div className="grid gap-1"><Label htmlFor="t-date">Date</Label><Input id="t-date" type="date" value={f["reading_date"]} onChange={(e) => setF({ ...f, reading_date: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="t-strain">Strain</Label><select id="t-strain" className="h-9 rounded-md border bg-background px-2 text-sm" value={f["strain_id"]} onChange={(e) => setF({ ...f, strain_id: e.target.value })} required><option value="">Choose…</option>{strains?.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}</select></div>
        <div className="grid gap-1"><Label htmlFor="t-batch">Batch</Label><Input id="t-batch" type="number" value={f["batch_number"]} onChange={(e) => setF({ ...f, batch_number: e.target.value })} /></div>
        {fields.map(([k, l]) => <div key={k} className="grid gap-1"><Label htmlFor={k}>{l}</Label><Input id={k} type="number" step="any" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
        <div className="col-span-2 grid gap-1 md:col-span-3"><Label htmlFor="t-notes">Notes</Label><Input id="t-notes" value={f["notes"]} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
        <Button type="submit" className="self-end">Save reading</Button>
      </form>
      {!env?.length ? <Empty>No readings yet.</Empty> : (
        <div className="overflow-x-auto rounded-lg border bg-card"><table className="w-full text-sm"><thead className="bg-muted text-left text-xs"><tr><th className="p-2">Date</th><th className="p-2">Strain</th>{fields.map(([k, l]) => <th key={k} className="p-2">{l}</th>)}<th className="p-2">By</th></tr></thead>
          <tbody>{env.map((r) => <tr key={r.id} className="border-t"><td className="p-2">{shortDate(r.reading_date)}</td><td className="p-2 font-mono">{strains?.find((s) => s.id === r.strain_id)?.code}</td>{fields.map(([k]) => <td key={k} className="p-2 font-mono">{r[k] ?? "—"}</td>)}<td className="p-2">{who(r.created_by)}</td></tr>)}</tbody></table></div>
      )}
    </div>
  );
}
