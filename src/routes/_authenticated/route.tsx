import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, CalendarRange, Sprout, Dna, FlaskConical, LogOut, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isAccountMaster } from "@/lib/account-admin.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    if (
      data.user.user_metadata["require_password_change"] === true &&
      location.pathname !== "/change-password"
    ) {
      throw redirect({ to: "/change-password" });
    }
    return { user: data.user };
  },
  component: AppLayout,
});

const nav = [
  { to: "/dashboard", label: "Today", icon: LayoutDashboard },
  { to: "/batches", label: "Batches", icon: CalendarRange },
  { to: "/mothers", label: "Mothers", icon: Sprout },
  { to: "/strains", label: "Strains", icon: Dna },
  { to: "/tests", label: "Tests", icon: FlaskConical },
] as const;

function AppLayout() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: isMaster } = useQuery({
    queryKey: ["is-account-master"],
    queryFn: () => isAccountMaster(),
  });
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden bg-sidebar text-sidebar-foreground md:flex md:flex-col md:sticky md:top-0 md:h-screen">
        <div className="px-5 py-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-sidebar-primary">Clone dept</p>
          <p className="mt-1 font-display text-sm font-medium uppercase tracking-[0.2em]">Mother Rotation</p>
        </div>
        <nav className="grid gap-1 px-3">
          {[
            ...nav,
            ...(isMaster ? [{ to: "/accounts" as const, label: "Accounts", icon: Users }] : []),
          ].map((n) => (
            <Link key={n.to} to={n.to} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent text-sidebar-primary font-semibold" }}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-sidebar-border p-4 text-xs">
          <p className="truncate opacity-70">{user.email}</p>
          <button onClick={signOut} className="mt-2 flex items-center gap-2 hover:text-sidebar-primary"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 pb-20 md:pb-0">
        <header className="flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
          <p className="font-display text-sm font-medium uppercase tracking-[0.2em]">Mother Rotation</p>
          <button onClick={signOut} aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8"><Outlet /></main>
      </div>
      <nav
        className={`fixed inset-x-0 bottom-0 z-40 grid ${isMaster ? "grid-cols-6" : "grid-cols-5"} border-t border-sidebar-border bg-sidebar md:hidden`}
      >
        {[
          ...nav,
          ...(isMaster ? [{ to: "/accounts" as const, label: "Accounts", icon: Users }] : []),
        ].map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground"
            activeProps={{ className: "text-primary font-semibold" }}
          >
            <n.icon className="h-5 w-5" /> {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
