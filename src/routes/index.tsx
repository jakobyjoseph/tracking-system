import { createFileRoute, Link } from "@tanstack/react-router";
import { Sprout, CalendarClock, Scissors, FlaskConical, ArrowUpRight, ArrowRight } from "lucide-react";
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
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between border-b px-5 py-4 md:px-10">
        <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground"><Sprout className="h-5 w-5" /></span><span className="font-display text-sm font-bold">Mother Rotation</span></div>
        <span className="font-mono text-[10px] text-muted-foreground">CLONE DEPT</span>
      </header>
      <section className="relative isolate flex min-h-[440px] items-center overflow-hidden bg-sidebar text-cover-foreground md:min-h-[510px]">
        <div className="mx-auto w-full max-w-6xl px-6 py-12 md:px-10 md:py-16">
          <p className="flex items-center gap-2 font-mono text-xs text-sidebar-primary"><span className="h-1.5 w-1.5 rounded-full bg-current" />MOTHER PROGRAM</p>
          <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">Mother Rotation<br />Tracker</h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-cover-foreground/85">Grow only the moms you need, right when you need them.</p>
          <Button asChild size="lg" className="mt-7 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
            <Link to="/dashboard">Open the tracker<ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-6 py-8 md:px-10 md:py-10">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Your growing workspace</h2><Sprout className="h-5 w-5 text-primary" /></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary"><f.icon className="h-5 w-5" /></span><ArrowUpRight className="h-4 w-4 text-muted-foreground/50" /></div>
              <h2 className="mt-5 text-sm font-bold">{f.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
