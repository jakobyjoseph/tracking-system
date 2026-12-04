import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Stat, Pill, Loading } from "@/components/app/ui-bits";
import { useBatches, useMothers, useStrains } from "@/lib/data";
import { batchWithMode } from "@/lib/batches";
import { batchForDate, projectMother, today, addDays, POT_SPOTS } from "@/lib/schedule";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Today · Mother Rotation" }, { name: "description", content: "Today" }, { property: "og:title", content: "Today" }, { property: "og:description", content: "Today" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data: mothers, isLoading } = useMothers();
  const { data: strains } = useStrains();
  const { data: overrides } = useBatches();
  if (isLoading) return <Loading />;
  const t = today(), end = addDays(t, 7);
  const cur = batchWithMode(batchForDate(t), overrides);
  const active = (mothers ?? []).filter((m) => m.stage !== "ended");
  const tasks: { date: string; text: string; warn?: boolean }[] = [];
  for (let n = cur.number - 7; n <= cur.number + 1; n++) {
    const b = batchWithMode(n, overrides);
    if (b.cloneStart >= t && b.cloneStart <= end) tasks.push({ date: b.cloneStart, text: `Clone B${n} (Set ${b.set})` });
    if (b.transplant >= t && b.transplant <= end) tasks.push({ date: b.transplant, text: `Transplant B${n}` });
    if (b.vegFlip >= t && b.vegFlip <= end && b.pullMode !== "none") tasks.push({ date: b.vegFlip, text: `Pull moms from B${n} before flip` });
  }
  for (const m of active) {
    const s = strains?.find((x) => x.id === m.strain_id); if (!s) continue;
    const p = projectMother(m, s);
    if (m.stage === "cube" && p.potUp && p.potUp <= end) tasks.push({ date: p.potUp, text: `Pot up ${m.label}`, warn: p.overdueForPot });
    if (m.stage === "potted" && p.cutDown && p.cutDown <= end) tasks.push({ date: p.cutDown, text: `Cut down ${m.label}`, warn: p.pastCutDown });
  }
  tasks.sort((a, b) => a.date.localeCompare(b.date));
  const count = (l: string) => active.filter((m) => m.location === l).length;
  const potted = active.filter((m) => m.stage === "potted").length;
  return (
    <div className="grid gap-6">
      <PageHeader title={`This week: B${cur.number}`} sub={`Set ${cur.set} · clone ${shortDate(cur.cloneStart)} · day 1 ${shortDate(cur.day1)}`} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Pot spots" value={`${potted}/${POT_SPOTS}`} />
        <Stat label="Genetics" value={count("genetics")} />
        <Stat label="Veg tables" value={count("veg")} />
        <Stat label="Overdue" value={tasks.filter((x) => x.warn).length} tone={tasks.some((x) => x.warn) ? "warn" : "ok"} />
      </div>
      <section className="rounded-lg border bg-card p-4">
        <h2 className="font-semibold">Due in the next 7 days</h2>
        {tasks.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nothing due.</p> : (
          <ul className="mt-2 divide-y text-sm">{tasks.map((x, i) => <li key={i} className="flex justify-between gap-2 py-2"><span>{x.text}</span><span className="font-mono">{x.warn ? <Pill tone="danger">Overdue {shortDate(x.date)}</Pill> : shortDate(x.date)}</span></li>)}</ul>
        )}
        <Link to="/batches" className="mt-3 inline-block text-sm text-primary">Full schedule →</Link>
      </section>
    </div>
  );
}
