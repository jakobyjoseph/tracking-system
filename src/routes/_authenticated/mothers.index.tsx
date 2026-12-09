import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PageHeader, Pill, Loading, Empty } from "@/components/app/ui-bits";
import { MotherForm } from "@/components/app/MotherForm";
import { LocationSelect } from "@/components/app/LocationSelect";
import { SearchInput } from "@/components/app/SearchInput";
import { STAGES, stageLabel, useCutLogs, useLocations, useMothers, useStrains, useWrite } from "@/lib/data";
import { POTTED_LOCATIONS } from "@/lib/location-rules";
import { diffDays, projectMother, readyForBatch, today, TRANSPLANT_DAY } from "@/lib/schedule";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/mothers/")({
  head: () => ({ meta: [{ title: "Mothers · Mother Rotation" }, { name: "description", content: "Every mother with age, stage, location and projections." }, { property: "og:title", content: "Mothers" }, { property: "og:description", content: "Every mother with age, stage and projections." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  validateSearch: (search: Record<string, unknown>): MothersSearch => {
    const out: MothersSearch = {};
    const location = search["location"], stage = search["stage"];
    if (typeof location === "string" && location) out.location = location;
    if (typeof stage === "string" && stage) out.stage = stage;
    return out;
  },
  component: MothersPage,
});

type MothersSearch = { location?: string; stage?: string };
const STAGE_FILTERS = ["active", "cube", "potted", "ended", "all"];
type SortBy = "newest" | "strain" | "batch" | "age";
/** Ascending compare that always puts missing values last. */
function nullsLast(a: number | null | undefined, b: number | null | undefined): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return a - b;
}

type BulkStage = (typeof STAGES)[number]["value"];

function MothersPage() {
  const { data: mothers, isLoading } = useMothers();
  const { data: strains } = useStrains();
  const { data: cuts } = useCutLogs();
  const { label: locationLabel } = useLocations();
  const bulkUpdate = useWrite("mothers", "bulkUpdate");
  const search = Route.useSearch();
  const [stage, setStage] = useState(search.stage && STAGE_FILTERS.includes(search.stage) ? search.stage : "active");
  const [loc, setLoc] = useState(search.location ?? "all");
  const [strain, setStrain] = useState("all");
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [query, setQuery] = useState("");
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<"location" | "status" | null>(null);
  const [bulkLocation, setBulkLocation] = useState("veg");
  const [bulkStage, setBulkStage] = useState<BulkStage>("cube");
  const [potLocation, setPotLocation] = useState("");

  if (isLoading) return <Loading />;
  const now = today();
  const q = query.trim().toLowerCase();
  const filtered = (mothers ?? []).filter((m) =>
    (stage === "all" || (stage === "active" ? m.stage !== "ended" : m.stage === stage)) &&
    (loc === "all" || m.location === loc) && (strain === "all" || m.strain_id === strain))
    .map((m) => {
      const s = strains?.find((x) => x.id === m.strain_id);
      return { m, s, p: s ? projectMother(m, s, now) : null };
    })
    .filter(({ m, s }) => !q || [m.label, s?.code ?? "", stageLabel(m.stage), locationLabel(m.location), m.source_batch == null ? "" : `b${m.source_batch}`, m.supplies_batch == null ? "" : `b${m.supplies_batch}`]
      .some((text) => text.toLowerCase().includes(q)));
  const code = (r: (typeof filtered)[number]) => r.s?.code ?? "";
  const byLabel = (a: (typeof filtered)[number], b: (typeof filtered)[number]) => a.m.label.localeCompare(b.m.label, undefined, { numeric: true });
  const rows = sortBy === "newest" ? filtered : [...filtered].sort((a, b) =>
    sortBy === "strain" ? code(a).localeCompare(code(b)) || nullsLast(a.m.source_batch, b.m.source_batch) || byLabel(a, b)
    : sortBy === "batch" ? nullsLast(a.m.source_batch, b.m.source_batch) || code(a).localeCompare(code(b)) || byLabel(a, b)
    : nullsLast(a.p?.ageDays == null ? null : -a.p.ageDays, b.p?.ageDays == null ? null : -b.p.ageDays) || byLabel(a, b));
  const list = rows.map((r) => r.m);
  const selectedMothers = (mothers ?? []).filter((m) => selected.includes(m.id));
  const allShownSelected = list.length > 0 && list.every((m) => selected.includes(m.id));
  const sel = "h-9 rounded-md border bg-card px-2 text-sm";

  function toggleSelected(id: string) {
    setSelected((prev) => prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]);
  }

  function changeSelectMode() {
    setSelectMode((prev) => !prev);
    setSelected([]);
    setDialog(null);
  }

  function openLocationDialog() {
    setBulkLocation(selectedMothers[0]?.location ?? "veg");
    setDialog("location");
  }

  function openStatusDialog() {
    setBulkStage("cube");
    setPotLocation("");
    setDialog("status");
  }

  function finishBulkUpdate(count: number, action: string) {
    toast.success(`${action} updated for ${count} ${count === 1 ? "mother" : "mothers"}`);
    setDialog(null);
    setSelectMode(false);
    setSelected([]);
  }

  async function applyLocation() {
    const rows = selectedMothers.map((m) => ({ id: m.id, location: bulkLocation }));
    if (!rows.length || !bulkLocation) return;
    try {
      await bulkUpdate.mutateAsync({ values: rows });
      finishBulkUpdate(rows.length, "Location");
    } catch { /* Keep the selection and dialog open for retry; the mutation displays the error. */ }
  }

  async function applyStatus() {
    const date = today();
    const rows = selectedMothers.map((m) => ({
      id: m.id,
      stage: bulkStage,
      ...(bulkStage === "potted" ? {
        potted_date: m.potted_date ?? date,
        ...(potLocation ? { location: potLocation } : {}),
      } : {}),
      ...(bulkStage === "ended" ? { ended_date: m.ended_date ?? date } : {}),
    }));
    if (!rows.length) return;
    try {
      await bulkUpdate.mutateAsync({ values: rows });
      finishBulkUpdate(rows.length, "Status");
    } catch { /* Keep the selection and dialog open for retry; the mutation displays the error. */ }
  }

  return (
    <div className={selectMode && selected.length ? "pb-24" : ""}>
      <PageHeader title="Mothers" sub={`${list.length} shown`} action={
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={selectMode ? "secondary" : "outline"} onClick={changeSelectMode}>{selectMode ? "Done" : "Select"}</Button>
          <MotherForm trigger={<Button size="sm"><Plus className="h-4 w-4" /> Add</Button>} />
        </div>
      } />
      <SearchInput value={query} onChange={setQuery} placeholder="Search mothers" />
      <div className="mb-4 flex flex-wrap gap-2">
        <select aria-label="Stage" className={sel} value={stage} onChange={(e) => setStage(e.target.value)}>
          <option value="active">Active</option><option value="cube">In cube</option><option value="potted">Potted</option><option value="ended">Ended</option><option value="all">All</option>
        </select>
        <LocationSelect id="mother-location-filter" className={sel} value={loc} onChange={setLoc} filter />
        <select aria-label="Strain" className={sel} value={strain} onChange={(e) => setStrain(e.target.value)}>
          <option value="all">All strains</option>{strains?.map((s) => <option key={s.id} value={s.id}>{s.code}</option>)}
        </select>
        <select aria-label="Sort by" className={sel} value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
          <option value="newest">Newest added</option><option value="strain">Strain A–Z</option><option value="batch">Batch #</option><option value="age">Days old</option>
        </select>
      </div>
      {selectMode && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3">
          <Button size="sm" variant="outline" disabled={!list.length || allShownSelected} onClick={() => setSelected((prev) => [...new Set([...prev, ...list.map((m) => m.id)])])}>Select all shown</Button>
          <span className="text-sm text-muted-foreground" aria-live="polite">{selected.length} selected</span>
        </div>
      )}
      {list.length === 0 ? q ? <Empty>No mothers match</Empty> : <Empty>No mothers yet. Pull moms from a batch on the Batches page, or add one here.</Empty> : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ m, s, p }) => {
            const inClone = !!m.clone_date && !!m.selected_date && now < m.selected_date;
            const total = cuts?.filter((c) => c.mother_id === m.id).reduce((a, c) => a + c.cuts, 0) ?? 0;
            const ready = p && m.supplies_batch && m.stage !== "ended" ? readyForBatch(p, m.supplies_batch) : null;
            const content = (
              <>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    {selectMode && <Checkbox aria-label={`Select ${m.label}`} checked={selected.includes(m.id)} onClick={(e) => e.stopPropagation()} onCheckedChange={() => toggleSelected(m.id)} />}
                    <div className="min-w-0"><p className="truncate font-mono font-semibold">{m.label}</p><p className="text-xs text-muted-foreground">{s?.code} · {stageLabel(m.stage)} · {locationLabel(m.location)}</p>
                      {m.source_batch != null ? <p className="mt-0.5 text-xs text-muted-foreground">From B{m.source_batch} · {m.supplies_batch != null ? `Supplies B${m.supplies_batch}` : "no supply batch"}</p>
                        : m.supplies_batch != null ? <p className="mt-0.5 text-xs text-muted-foreground">Supplies B{m.supplies_batch}</p> : null}
                    </div>
                  </div>
                  {inClone && m.clone_date ? (
                    <p className="text-right font-mono text-xl font-semibold text-primary">{diffDays(now, m.clone_date) + 1}/{TRANSPLANT_DAY}<span className="block font-sans text-xs font-normal text-muted-foreground">clone day</span></p>
                  ) : m.selected_date ? (
                    <p className="text-right font-mono text-xl font-semibold text-primary">{p?.daysInCube ?? "—"}<span className="text-xs text-muted-foreground">d</span><span className="block font-sans text-xs font-normal text-muted-foreground">in cube</span></p>
                  ) : (
                    <p className="font-mono text-xl font-semibold text-primary">{p?.ageDays ?? "—"}<span className="text-xs text-muted-foreground">d</span></p>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {m.stage === "cube" && <Pill tone={p?.overdueForPot ? "danger" : "muted"}>Pot up {shortDate(p?.potUp)}</Pill>}
                  {m.stage === "potted" && <Pill tone={p?.pastCutDown ? "danger" : "muted"}>Cut down {shortDate(p?.cutDown)}</Pill>}
                  {m.supplies_batch && <Pill tone={ready === "ready" ? "ok" : ready === "late" ? "warn" : "muted"}>→ B{m.supplies_batch}{ready === "late" ? " · late" : ready === "early" ? " · early" : ""}</Pill>}
                  {total > 0 && <Pill>{total} cuts</Pill>}
                  {m.health && <Pill tone={m.health <= 2 ? "danger" : "muted"}>Health {m.health}/5</Pill>}
                </div>
              </>
            );
            return selectMode ? (
              <div key={m.id} className="cursor-pointer rounded-lg border bg-card p-4 transition-colors hover:border-primary" onClick={() => toggleSelected(m.id)}>{content}</div>
            ) : (
              <Link key={m.id} to="/mothers/$id" params={{ id: m.id }} className="rounded-lg border bg-card p-4 transition-colors hover:border-primary">{content}</Link>
            );
          })}
        </div>
      )}

      {selectMode && selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 shadow-lg backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-2 p-3">
            <span className="mr-auto text-sm font-medium">{selected.length} selected</span>
            <Button size="sm" variant="outline" onClick={openLocationDialog}>Change location</Button>
            <Button size="sm" onClick={openStatusDialog}>Change status</Button>
            <Button size="sm" variant="ghost" onClick={changeSelectMode}>Cancel</Button>
          </div>
        </div>
      )}

      <Dialog open={dialog === "location"} onOpenChange={(open) => { if (!bulkUpdate.isPending) setDialog(open ? "location" : null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Change location</DialogTitle><DialogDescription>Move {selected.length} selected {selected.length === 1 ? "mother" : "mothers"} without changing status.</DialogDescription></DialogHeader>
          <div className="grid gap-2"><Label htmlFor="bulk-location">New location</Label><LocationSelect id="bulk-location" className={sel} value={bulkLocation} onChange={setBulkLocation} /></div>
          <DialogFooter><Button variant="outline" disabled={bulkUpdate.isPending} onClick={() => setDialog(null)}>Cancel</Button><Button disabled={bulkUpdate.isPending || !bulkLocation} onClick={applyLocation}>{bulkUpdate.isPending ? "Saving…" : "Apply"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "status"} onOpenChange={(open) => { if (!bulkUpdate.isPending) setDialog(open ? "status" : null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Change status</DialogTitle><DialogDescription>Update {selected.length} selected {selected.length === 1 ? "mother" : "mothers"}. Existing potted and ended dates are kept.</DialogDescription></DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="bulk-stage">New status</Label>
            <select id="bulk-stage" className={sel} value={bulkStage} onChange={(e) => setBulkStage(e.target.value as BulkStage)}>{STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          </div>
          {bulkStage === "potted" && (
            <div className="grid gap-2">
              <Label htmlFor="bulk-pot-location">Location (optional)</Label>
              <select id="bulk-pot-location" className={sel} value={potLocation} onChange={(e) => setPotLocation(e.target.value)}>
                <option value="">Keep current location</option>
                {POTTED_LOCATIONS.map((value) => <option key={value} value={value}>{locationLabel(value)}</option>)}
              </select>
            </div>
          )}
          <DialogFooter><Button variant="outline" disabled={bulkUpdate.isPending} onClick={() => setDialog(null)}>Cancel</Button><Button disabled={bulkUpdate.isPending} onClick={applyStatus}>{bulkUpdate.isPending ? "Saving…" : "Apply"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
