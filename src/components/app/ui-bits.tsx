import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string | undefined; tone?: "warn" | "ok" | undefined }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-2xl font-semibold", tone === "warn" && "text-destructive", tone === "ok" && "text-success")}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SetBadge({ set }: { set: number }) {
  const tones = ["", "bg-chart-1 text-primary-foreground", "bg-chart-2 text-accent-foreground", "bg-chart-3 text-primary-foreground"];
  return <span className={cn("inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold", tones[set] ?? "bg-muted")}>SET {set}</span>;
}

export function Pill({ children, tone }: { children: ReactNode; tone?: "warn" | "ok" | "danger" | "muted" }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
      tone === "warn" && "bg-warning/25 text-warning-foreground",
      tone === "ok" && "bg-success/15 text-success",
      tone === "danger" && "bg-destructive/15 text-destructive",
      (!tone || tone === "muted") && "bg-muted text-muted-foreground")}>{children}</span>
  );
}

export function Loading() {
  return <p className="py-10 text-center text-sm text-muted-foreground">Loading…</p>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{children}</p>;
}
