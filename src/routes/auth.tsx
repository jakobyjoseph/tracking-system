import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sprout, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · Mother Rotation Tracker" },
      { name: "description", content: "Sign in to your team's mother rotation tracker." },
      { property: "og:title", content: "Sign in · Mother Rotation Tracker" },
      { property: "og:description", content: "Sign in to your team's mother rotation tracker." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate({ to: "/dashboard", replace: true });
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) toast.error(error.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-content grid min-h-screen place-items-center bg-background px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex items-center justify-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground"><Sprout className="h-6 w-6" /></span><span className="font-display text-lg font-bold">Mother Rotation</span></div>
        <div className="rounded-lg border border-t-4 border-t-primary bg-card p-6 shadow-raised sm:p-8">
        <p className="font-mono text-[10px] text-muted-foreground">TEAM WORKSPACE</p>
        <h1 className="mt-3 text-2xl font-extrabold">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Ask your workspace master to create an account for you.</p>
        <form onSubmit={submit} className="mt-6 grid gap-3">
          <div className="grid gap-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="grid gap-1.5"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <Button type="submit" disabled={busy} className="mt-2">{busy ? "Signing in..." : "Sign in"}<ArrowRight /></Button>
        </form>
        </div>
      </div>
    </div>
  );
}
