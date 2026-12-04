import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, Pill, Loading, Empty } from "@/components/app/ui-bits";
import { MotherForm } from "@/components/app/MotherForm";
import { LOCATIONS, locationLabel, stageLabel, useCutLogs, useMothers, useStrains } from "@/lib/data";
import { projectMother, readyForBatch } from "@/lib/schedule";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/mothers/")({
  head: () => ({ meta: [{ title: "Mothers · Mother Rotation" }, { name: "description", content: "Every mother with age, stage, location and projections." }, { property: "og:title", content: "Mothers" }, { property: "og:description", content: "Every mother with age, stage and projections." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: MothersPage,
});

function MothersPage() {
  const { data: mothers, isLoading } = useMothers();
  const { data: strains } = useStrains();
  const { data: cuts } = useCutLogs();
  const [stage, setStage] = useState("active");
  const [loc, setLoc] = useState("all");
  const [strain, setStrain] = useState("all");

  if (isLoading) return <Loading />;
  const list = (mothers ?? []).filter((m) =>
    (stage === "all" || (stage === "active" ? m.stage !== "ended" : m.stage === stage)) &&
    (loc === "all" || m.location === loc) && (strain === "all" || m.strain_id === strain));
  const sel = "h-9 rounded-md border bg-card px-2 text-sm";

  return (
    <div>
      <PageHeader title="Mothers" sub={`${list.length} shown`} action={<MotherForm trigger={<Button size="sm"><Plus className="h-4 w-4" /> Add</Button>} />} />
      <div className="mb-4 flex flex-wrap gap-2">
        <select aria-label="Stage" className={sel} value={stage} onChange={(e) => setStage(e.target.value)}>
          <option value="active">Active</option><option value="cube">In cube</option><option value="potted">Potted</option><option value="ended">Ended</option><option value="all">All</option>
        </select>
        <select aria-label="Location" className={sel} value={loc} onChange={(e) => setLoc(e.target.value)}>
          <option value="all">All locations</option>{LOCATIONS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
        <select aria-label="Strain" className={sel} value={strain} onChange={(e) => setStrain(e.target.value)}>
          <option value="all">All strains</option>{strains?.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
        </select>
      </div>
      {list.length === 0 ? <Empty>No mothers yet. Pull moms from a batch on the Batches page, or add one here.</Empty> : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => {
            const s = strains?.find((x) => x.id === m.strain_id);
            const p = s ? projectMother(m, s) : null;
            const total = cuts?.filter((c) => c.mother_id === m.id).reduce((a, c) => a + c.cuts, 0) ?? 0;
            const ready = p && m.supplies_batch && m.stage !== "ended" ? readyForBatch(p, m.supplies_batch) : null;
            return (
              <Link key={m.id} to="/mothers/$id" params={{ id: m.id }} className="rounded-lg border bg-card p-4 transition-colors hover:border-primary">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="min-w-0"><p className="truncate font-mono font-semibold">{m.label}</p><p className="text-xs text-muted-foreground">{s?.code} · {stageLabel(m.stage)} · {locationLabel(m.location)}</p></div>
                  <p className="font-mono text-xl font-semibold text-primary">{p?.ageDays ?? "—"}<span className="text-xs text-muted-foreground">d</span></p>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {m.stage === "cube" && <Pill tone={p?.overdueForPot ? "danger" : "muted"}>Pot up {shortDate(p?.potUp)}</Pill>}
                  {m.stage === "potted" && <Pill tone={p?.pastCutDown ? "danger" : "muted"}>Cut down {shortDate(p?.cutDown)}</Pill>}
                  {m.supplies_batch && <Pill tone={ready === "ready" ? "ok" : ready === "late" ? "warn" : "muted"}>→ B{m.supplies_batch}{ready === "late" ? " · late" : ready === "early" ? " · early" : ""}</Pill>}
                  {total > 0 && <Pill>{total} cuts</Pill>}
                  {m.health && <Pill tone={m.health <= 2 ? "danger" : "muted"}>Health {m.health}/5</Pill>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
