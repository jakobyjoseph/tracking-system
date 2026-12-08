import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRight, LoaderCircle, Sprout } from "lucide-react";

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-6">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-medium leading-tight md:text-4xl">{title}</h1>
        {sub && <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string | undefined; tone?: "warn" | "ok" | undefined }) {
  return (
    <div className={cn("relative rounded-lg border bg-card p-4 md:p-5", tone === "warn" && "border-destructive/30", tone === "ok" && "border-success/30")}>
      <div className="flex items-center justify-between gap-2"><p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{label}</p><ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground/50" /></div>
      <p className={cn("mt-3 font-display text-3xl font-medium", tone === "warn" && "text-destructive", tone === "ok" && "text-success")}>{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SetBadge({ set }: { set: number }) {
  const tones = ["", "bg-set-one text-set-one-foreground", "bg-set-two text-set-two-foreground", "bg-set-three text-set-three-foreground"];
  return <span className={cn("inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-[11px] font-semibold", tones[set] ?? "bg-muted")}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />SET {set}</span>;
}

export function Pill({ children, tone }: { children: ReactNode; tone?: "warn" | "ok" | "danger" | "muted" }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
      tone === "warn" && "bg-warning/15 text-warning",
      tone === "ok" && "bg-success/12 text-success",
      tone === "danger" && "bg-destructive/12 text-destructive",
      (!tone || tone === "muted") && "bg-foreground/8 text-muted-foreground")}>{children}</span>
  );
}

export function Loading() {
  return <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" />Loading…</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="grid justify-items-center gap-4 border-y border-dashed py-14 text-center"><Sprout className="h-9 w-9 text-primary/50" /><p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{children}</p></div>;
}
