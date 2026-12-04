import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader, SetBadge, Pill, Loading } from "@/components/app/ui-bits";
import { useBatches, useMothers, useStrains, useWrite } from "@/lib/data";
import { batchWithMode } from "@/lib/batches";
import { batchForDate, today, type PullMode } from "@/lib/schedule";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/batches")({
  head: () => ({ meta: [{ title: "Batch schedule · Mother Rotation" }, { name: "description", content: "Weekly batch rotation with pull and supply dates." }, { property: "og:title", content: "Batch schedule" }, { property: "og:description", content: "Weekly batch rotation with pull and supply dates." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: BatchesPage,
});

const modeLabel: Record<PullMode, string> = { supply: "Pull & supply", observe: "Observe only", none: "No pull" };

function BatchesPage() {
  const { data: overrides, isLoading } = useBatches();
  const { data: strains } = useStrains();
  const { data: mothers } = useMothers();
  const upsert = useWrite("batches", "upsert", "Batch updated");
  const insertMoms = useWrite("mothers", "insert", "Mothers added");
  const current = batchForDate(today());
  const [from, setFrom] = useState(current - 3);
  const rows = Array.from({ length: 14 }, (_, i) => batchWithMode(from + i, overrides));

  function pull(n: number) {
    const b = batchWithMode(n, overrides);
    const set = strains?.filter((s) => s.set_number === b.set) ?? [];
    const values = set.flatMap((s) =>
      Array.from({ length: s.mothers_per_pull }, (_, i) => ({
        label: `${s.code}-${n}-${String.fromCharCode(65 + i)}`,
        strain_id: s.id,
        source_batch: n,
        supplies_batch: b.suppliesBatch,
        stage: "cube",
        location: "genetics",
        clone_date: b.day1,
        selected_date: today(),
      })),
    );
    insertMoms.mutate({ values: values as unknown as Record<string, unknown> });
  }

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Batch schedule" sub={`This week is B${current}. Moms pulled from a batch supply the batch ${9} weeks later.`}
        action={<div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setFrom(from - 7)}>Earlier</Button><Button variant="outline" size="sm" onClick={() => setFrom(from + 7)}>Later</Button></div>} />
      <div className="grid gap-3">
        {rows.map((b) => {
          const pulled = mothers?.filter((m) => m.source_batch === b.number).length ?? 0;
          const setStrains = strains?.filter((s) => s.set_number === b.set).map((s) => s.code).join(" · ");
          return (
            <div key={b.number} className={cn("rounded-lg border bg-card p-4", b.number === current && "ring-2 ring-primary")}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-lg font-semibold">B{b.number}</span>
                    <SetBadge set={b.set} />
                    {b.number === current && <Pill tone="ok">Cloning this week</Pill>}
                    {pulled > 0 && <Pill>{pulled} moms pulled</Pill>}
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{setStrains}</p>
                </div>
                <select aria-label={`Pull mode for B${b.number}`} className="h-8 rounded-md border bg-background px-2 text-xs" value={b.pullMode}
                  onChange={(e) => upsert.mutate({ values: { number: b.number, pull_mode: e.target.value } })}>
                  {Object.entries(modeLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                <div><dt className="text-xs text-muted-foreground">Clone (Wed)</dt><dd className="font-mono">{shortDate(b.cloneStart)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Transplant · day 25</dt><dd className="font-mono">{shortDate(b.transplant)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Flip to flower</dt><dd className="font-mono">{shortDate(b.vegFlip)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Moms supply</dt><dd className="font-mono">{b.suppliesBatch ? `B${b.suppliesBatch}` : "—"}</dd></div>
                <div className="col-span-2 sm:col-span-1">
                  {b.pullMode !== "none" && (
                    <Button size="sm" variant={pulled ? "outline" : "default"} disabled={insertMoms.isPending} onClick={() => pull(b.number)}>
                      {pulled ? "Pull more" : "Pull moms"}
                    </Button>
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
