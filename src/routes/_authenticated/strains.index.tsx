import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, SetBadge, Pill, Loading } from "@/components/app/ui-bits";
import { useStrains, useMothers } from "@/lib/data";

export const Route = createFileRoute("/_authenticated/strains/")({
  head: () => ({ meta: [{ title: "Strains · Mother Rotation" }, { name: "description", content: "Strains" }, { property: "og:title", content: "Strains" }, { property: "og:description", content: "Strains" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: StrainsPage,
});

function StrainsPage() {
  const { data: strains, isLoading } = useStrains();
  const { data: mothers } = useMothers();
  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Strains" sub="Tap a strain for its profile and settings." />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {strains?.map((s) => (
          <Link key={s.id} to="/strains/$code" params={{ code: s.code }} className="rounded-lg border bg-card p-4 hover:border-primary">
            <div className="flex items-center justify-between"><span className="font-mono text-lg font-semibold">{s.code}</span><SetBadge set={s.set_number} /></div>
            <p className="mt-1 text-xs text-muted-foreground">{s.trays_per_batch} trays · {s.cube_days}d cube · {mothers?.filter((m) => m.strain_id === s.id && m.stage !== "ended").length ?? 0} active moms</p>
            {s.at_risk && <Pill tone="warn">May miss quota</Pill>}
          </Link>
        ))}
      </div>
    </div>
  );
}
