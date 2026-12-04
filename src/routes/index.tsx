import { createFileRoute, Link } from "@tanstack/react-router";
import { Sprout, CalendarClock, Scissors, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mother Rotation Tracker" },
      { name: "description", content: "Plan mother pulls, track every clone mom from cube to cut-down, and learn each strain from your clone room data." },
      { property: "og:title", content: "Mother Rotation Tracker" },
      { property: "og:description", content: "Plan mother pulls, track clone moms and learn each strain from your data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  { icon: CalendarClock, title: "Batch rotation", text: "Weekly batches, set 1 → 2 → 3, with pull and supply dates worked out." },
  { icon: Sprout, title: "Every mother", text: "Age, stage, location and projected pot-up and cut-down dates." },
  { icon: Scissors, title: "Cuts & health", text: "Log cuts per mom and see if each strain hits its 6-tray quota." },
  { icon: FlaskConical, title: "Strain profiles", text: "VPD, leaf temps and runoff checks build a care profile per strain." },
];

function Index() {
  return (
    <div className="min-h-screen bg-sidebar text-sidebar-foreground">
      <div className="mx-auto max-w-5xl px-6 py-16 md:py-24">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-sidebar-primary">Clone dept · Mother program</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] md:text-6xl">
          Grow only the moms you need, right when you need them.
        </h1>
        <p className="mt-6 max-w-xl text-lg opacity-80">
          A shared tracker for your mother rotation: what to pull, what to pot, what's ready to cut, and what each strain is telling you.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
            <Link to="/dashboard">Open the tracker</Link>
          </Button>
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border border-sidebar-border bg-sidebar-accent p-5">
              <f.icon className="h-5 w-5 text-sidebar-primary" />
              <h2 className="mt-3 font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm opacity-75">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
