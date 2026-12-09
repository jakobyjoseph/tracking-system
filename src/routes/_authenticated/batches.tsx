import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BatchMothersDialog } from "@/components/app/BatchMothersDialog";
import { PageHeader, SetBadge, Loading, Empty } from "@/components/app/ui-bits";
import { SearchInput } from "@/components/app/SearchInput";
import { useBatches, useMothers, useStrains, useWrite } from "@/lib/data";
import { batchWithMode } from "@/lib/batches";
import { activeCloneBatch, batchPhase, SUPPLY_OFFSET, today, type BatchPhase, type PullMode } from "@/lib/schedule";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Sprout } from "lucide-react";

export const Route = createFileRoute("/_authenticated/batches")({
  head: () => ({ meta: [{ title: "Batch schedule · Mother Rotation" }, { name: "description", content: "Weekly batch rotation with pull and supply dates." }, { property: "og:title", content: "Batch schedule" }, { property: "og:description", content: "Weekly batch rotation with pull and supply dates." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: BatchesPage,
});

const modeLabel: Record<PullMode, string> = { supply: "Pull & supply", observe: "Observe only", none: "No pull" };

const phaseTone: Record<BatchPhase["phase"], string> = {
  clone: "bg-chart-3/20 text-foreground ring-1 ring-inset ring-chart-3/50",
  veg: "bg-success/15 text-success ring-1 ring-inset ring-success/30",
  flower: "bg-warning/15 text-warning ring-1 ring-inset ring-warning/30",
  upcoming: "bg-foreground/8 text-muted-foreground",
};

function phaseLabel(p: BatchPhase): string {
  if (p.phase === "clone") return p.day === null ? "Clone" : `Clone · day ${p.day}`;
  if (p.phase === "veg") return `Veg · day ${p.day}`;
  return p.phase === "flower" ? "Flower" : "Upcoming";
}

function BatchesPage() {
  const { data: overrides, isLoading } = useBatches();
  const { data: strains, isLoading: strainsLoading, isError: strainsError } = useStrains();
  const { data: mothers, isLoading: mothersLoading, isError: mothersError } = useMothers();
  const upsert = useWrite("batches", "upsert", "Batch updated");
  const on = today();
  const current = activeCloneBatch(on);
  const [from, setFrom] = useState(current - 3);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = q
    ? Array.from({ length: 51 }, (_, i) => batchWithMode(current - 20 + i, overrides)).filter((b) => [
        `b${b.number}`, `set ${b.set}`, batchPhase(b, on).phase,
        ...(strains ?? []).filter((s) => s.set_number === b.set).map((s) => s.code),
        ...(mothers ?? []).filter((m) => m.source_batch === b.number).map((m) => m.label),
      ].some((text) => text.toLowerCase().includes(q)))
    : Array.from({ length: 14 }, (_, i) => batchWithMode(from + i, overrides));

  if (isLoading) return <Loading />;
  return (
    <div className="app-content">
      <PageHeader title="Batch schedule" sub={`This week is B${current}. Moms pulled from a batch supply the batch ${SUPPLY_OFFSET} weeks later.`}
        action={q ? undefined : <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setFrom(from - 7)}><ChevronLeft />Earlier</Button><Button variant="outline" size="sm" onClick={() => setFrom(from + 7)}>Later<ChevronRight /></Button></div>} />
      <SearchInput value={query} onChange={setQuery} placeholder="Search batches" />
      {q && rows.length === 0 && <Empty>No batches match</Empty>}
      <div className="grid gap-3">
        {rows.map((b) => {
          const pulled = mothers?.filter((m) => m.source_batch === b.number && m.stage !== "ended").length ?? 0;
          const hasHistory = mothers?.some((m) => m.source_batch === b.number) ?? false;
          const phase = batchPhase(b, on);
          const inFlower = phase.phase === "flower";
          const isCurrent = b.number === current;
          const setStrains = strains?.filter((s) => s.set_number === b.set).map((s) => s.code).join(" · ");
          return (
            <div key={b.number} className={cn("rounded-lg border border-l-4 bg-card p-4 shadow-soft transition-shadow hover:shadow-raised md:p-5", b.set === 1 ? "border-l-set-one-foreground" : b.set === 2 ? "border-l-set-two-foreground" : "border-l-set-three-foreground", isCurrent && "bg-[color-mix(in_oklab,var(--primary)_8%,var(--card))] ring-2 ring-primary", inFlower && !isCurrent && "bg-muted/40 opacity-75 shadow-none")}>
              {hasHistory && (
                <div className={cn("mb-4 flex items-center gap-2.5 rounded-md border px-3 py-2.5 text-base font-semibold", pulled > 0 ? "border-primary/40 bg-primary/12 text-foreground" : "border-border bg-muted/60 text-muted-foreground")}>
                  <Sprout aria-hidden="true" className={cn("h-5 w-5 shrink-0", pulled > 0 && "text-primary")} />
                  <span className="min-w-0">{pulled > 0 ? `${pulled} moms pulled` : "Moms pulled · all ended"}</span>
                </div>
              )}
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-lg font-semibold">B{b.number}</span>
                    <SetBadge set={b.set} />
                    {!isCurrent && <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium", phaseTone[phase.phase])}>{phaseLabel(phase)}</span>}
                    {inFlower && <span className="inline-flex items-center rounded-full border border-dashed border-muted-foreground/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Unusable · in flower</span>}
                    {isCurrent && <span className="inline-flex items-center rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-primary-foreground">CLONING THIS WEEK</span>}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{setStrains}</p>
                </div>
                <select aria-label={`Pull mode for B${b.number}`} className="h-8 rounded-md border bg-background px-2 text-xs" value={b.pullMode}
                  onChange={(e) => upsert.mutate({ values: { number: b.number, pull_mode: e.target.value } })}>
                  {Object.entries(modeLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 border-t pt-4 text-sm sm:grid-cols-5 [&_dd]:mt-1 [&_dd]:font-medium">
                <div><dt className="text-xs text-muted-foreground">Clone (Wed)</dt><dd className="font-mono">{shortDate(b.cloneStart)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Transplant · day 25</dt><dd className="font-mono">{shortDate(b.transplant)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Flip to flower</dt><dd className="font-mono">{shortDate(b.vegFlip)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Moms supply</dt><dd className="font-mono">{b.suppliesBatch ? `B${b.suppliesBatch}` : "—"}</dd></div>
                <div className="col-span-2 sm:col-span-1">
                  {(b.pullMode !== "none" || hasHistory) && (
                    <BatchMothersDialog batch={b} strains={(strains ?? []).filter((s) => s.set_number === b.set)} mothers={mothers ?? []} loading={strainsLoading || mothersLoading || strainsError || mothersError} />
                  )}
                </div>
              </dl>
              {b.note && <p className="mt-2 text-xs text-muted-foreground">{b.note}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
