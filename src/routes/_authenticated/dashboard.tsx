import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Pill, Loading } from "@/components/app/ui-bits";
import { useBatches, useLocations, useMothers, useStrains } from "@/lib/data";
import { batchWithMode } from "@/lib/batches";
import { activeCloneBatch, projectMother, today, addDays, POT_SPOTS } from "@/lib/schedule";
import { shortDate } from "@/lib/format";
import { CalendarDays, ArrowRight, ChevronRight, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Today · Mother Rotation" }, { name: "description", content: "Today" }, { property: "og:title", content: "Today" }, { property: "og:description", content: "Today" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

const focusRing = "ring-offset-background focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset";
const card = "overflow-hidden rounded-lg border bg-card";
const heading = "flex items-center gap-2 text-sm font-semibold";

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
  const overdue = tasks.filter((x) => x.warn).length;
  return (
    <div className="app-content grid gap-5">
      <PageHeader title={`This week: B${cur.number}`} sub={`Set ${cur.set} · clone ${shortDate(cur.cloneStart)} · day 1 ${shortDate(cur.day1)}`} />
      <div className={`${card} grid grid-cols-2 divide-x`}>
        <Link to="/mothers" search={{ stage: "potted" }} className={`${focusRing} block p-4 transition-colors hover:bg-muted/60 active:bg-muted`}>
          <p className="text-xs font-medium text-muted-foreground">Pot spots</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold">{potted}/{POT_SPOTS}</p>
          <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (potted / POT_SPOTS) * 100)}%` }} /></div>
        </Link>
        <div className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Overdue</p>
          <p className={`mt-1.5 flex items-center gap-2 font-mono text-2xl font-semibold ${overdue > 0 ? "text-destructive" : "text-success"}`}><span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />{overdue}</p>
        </div>
      </div>
      <section className="grid gap-3">
        <h2 className={heading}><Sprout className="h-4 w-4 text-primary" />Mothers by location</h2>
        <ul className={`${card} divide-y text-sm`}>
          {locations.filter((location) => location.value !== "clone_room").map((location) => {
            const n = count(location.value);
            return (
              <li key={location.value}>
                <Link to="/mothers" search={{ location: location.value }} className={`${focusRing} flex min-h-12 items-center gap-3 px-4 transition-colors hover:bg-muted/60 active:bg-muted ${n === 0 ? "text-muted-foreground" : ""}`}>
                  <span className="min-w-0 flex-1 truncate">{location.label}</span>
                  <span className={`shrink-0 font-mono ${n === 0 ? "" : "font-semibold"}`}>{n}</span>
                  <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground/60" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3"><h2 className={heading}><CalendarDays className="h-4 w-4 text-primary" />Due in the next 7 days</h2><span className="font-mono text-xs text-muted-foreground">{tasks.length} due</span></div>
        <div className={card}>
          {tasks.length === 0 ? <div className="flex items-center gap-3 px-4 py-6 text-sm text-muted-foreground"><Sprout className="h-5 w-5 text-primary" />Nothing due.</div> : (
            <ul className="divide-y text-sm">{tasks.map((x, i) => <li key={i} className="flex items-center gap-3 px-4 py-3"><span className="w-14 shrink-0 font-mono text-xs text-muted-foreground">{shortDate(x.date)}</span><span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${x.warn ? "bg-destructive" : "bg-primary"}`} /><span className="min-w-0 flex-1">{x.text}</span>{x.warn && <span className="shrink-0 font-mono text-xs"><Pill tone="danger">Overdue {shortDate(x.date)}</Pill></span>}</li>)}</ul>
          )}
          <div className="border-t px-2 py-1.5"><Button asChild variant="ghost" size="sm" className="text-muted-foreground"><Link to="/batches">Full schedule<ArrowRight className="h-4 w-4" /></Link></Button></div>
        </div>
      </section>
    </div>
  );
}
