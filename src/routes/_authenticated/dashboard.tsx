import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Stat, Pill, Loading } from "@/components/app/ui-bits";
import { useBatches, useLocations, useMothers, useStrains } from "@/lib/data";
import { batchWithMode } from "@/lib/batches";
import { activeCloneBatch, projectMother, today, addDays, POT_SPOTS } from "@/lib/schedule";
import { shortDate } from "@/lib/format";
import { CalendarDays, ArrowRight, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Today · Mother Rotation" }, { name: "description", content: "Today" }, { property: "og:title", content: "Today" }, { property: "og:description", content: "Today" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

const cardLink = "block rounded-lg ring-offset-background transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:opacity-80 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none";

function Dashboard() {
  const { data: mothers, isLoading } = useMothers();
  const { data: strains } = useStrains();
  const { data: overrides } = useBatches();
  const { options: locations } = useLocations();
  if (isLoading) return <Loading />;
  const t = today(), end = addDays(t, 7);
  const cur = batchWithMode(activeCloneBatch(t), overrides);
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
    <div className="app-content grid gap-6">
      <PageHeader title={`This week: B${cur.number}`} sub={`Set ${cur.set} · clone ${shortDate(cur.cloneStart)} · day 1 ${shortDate(cur.day1)}`} />
      <div className="grid grid-cols-2 gap-3">
        <Link to="/mothers" search={{ stage: "potted" }} className={cardLink}><Stat label="Pot spots" value={`${potted}/${POT_SPOTS}`} /></Link>
        <Stat label="Overdue" value={tasks.filter((x) => x.warn).length} tone={tasks.some((x) => x.warn) ? "warn" : "ok"} />
      </div>
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold"><Sprout className="h-5 w-5 text-primary" />Mothers by location</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{locations.filter((location) => location.value !== "clone_room").map((location) => <Link key={location.value} to="/mothers" search={{ location: location.value }} className={cardLink}><Stat label={location.label} value={count(location.value)} /></Link>)}</div>
      </section>
      <section className="border-t pt-6">
        <div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-base font-bold"><CalendarDays className="h-5 w-5 text-primary" />Due in the next 7 days</h2><span className="font-mono text-xs text-muted-foreground">{tasks.length} due</span></div>
        {tasks.length === 0 ? <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground"><Sprout className="h-6 w-6 text-primary" />Nothing due.</div> : (
          <ul className="mt-4 divide-y text-sm">{tasks.map((x, i) => <li key={i} className="flex items-center justify-between gap-3 py-4"><span className="flex min-w-0 items-center gap-3"><span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${x.warn ? "bg-destructive" : "bg-primary"}`} /><span>{x.text}</span></span><span className="shrink-0 font-mono text-xs">{x.warn ? <Pill tone="danger">Overdue {shortDate(x.date)}</Pill> : shortDate(x.date)}</span></li>)}</ul>
        )}
        <Button asChild variant="outline" size="sm" className="mt-4"><Link to="/batches">Full schedule<ArrowRight className="h-4 w-4" /></Link></Button>
      </section>
    </div>
  );
}
