import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BatchMothersDialog } from "@/components/app/BatchMothersDialog";
import { PageHeader, SetBadge, Pill, Loading } from "@/components/app/ui-bits";
import { useBatches, useMothers, useStrains, useWrite } from "@/lib/data";
import { batchWithMode } from "@/lib/batches";
import { activeCloneBatch, SUPPLY_OFFSET, today, type PullMode } from "@/lib/schedule";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/batches")({
  head: () => ({ meta: [{ title: "Batch schedule · Mother Rotation" }, { name: "description", content: "Weekly batch rotation with pull and supply dates." }, { property: "og:title", content: "Batch schedule" }, { property: "og:description", content: "Weekly batch rotation with pull and supply dates." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: BatchesPage,
});

const modeLabel: Record<PullMode, string> = { supply: "Pull & supply", observe: "Observe only", none: "No pull" };

function BatchesPage() {
  const { data: overrides, isLoading } = useBatches();
  const { data: strains, isLoading: strainsLoading, isError: strainsError } = useStrains();
  const { data: mothers, isLoading: mothersLoading, isError: mothersError } = useMothers();
  const upsert = useWrite("batches", "upsert", "Batch updated");
  const current = activeCloneBatch(today());
  const [from, setFrom] = useState(current - 3);
  const rows = Array.from({ length: 14 }, (_, i) => batchWithMode(from + i, overrides));

  if (isLoading) return <Loading />;
  return (
    <div className="app-content">
      <PageHeader title="Batch schedule" sub={`This week is B${current}. Moms pulled from a batch supply the batch ${SUPPLY_OFFSET} weeks later.`}
        action={<div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setFrom(from - 7)}><ChevronLeft />Earlier</Button><Button variant="outline" size="sm" onClick={() => setFrom(from + 7)}>Later<ChevronRight /></Button></div>} />
      <div className="grid gap-3">
        {rows.map((b) => {
          const pulled = mothers?.filter((m) => m.source_batch === b.number && m.stage !== "ended").length ?? 0;
          const hasHistory = mothers?.some((m) => m.source_batch === b.number) ?? false;
          const setStrains = strains?.filter((s) => s.set_number === b.set).map((s) => s.code).join(" · ");
          return (
            <div key={b.number} className={cn("rounded-lg border border-l-4 bg-card p-4 shadow-soft transition-shadow hover:shadow-raised md:p-5", b.set === 1 ? "border-l-set-one-foreground" : b.set === 2 ? "border-l-set-two-foreground" : "border-l-set-three-foreground", b.number === current && "ring-1 ring-primary")}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-lg font-semibold">B{b.number}</span>
                    <SetBadge set={b.set} />
                    {b.number === current && <Pill tone="ok">Cloning this week</Pill>}
                    {pulled > 0 && <Pill>{pulled} active moms</Pill>}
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
