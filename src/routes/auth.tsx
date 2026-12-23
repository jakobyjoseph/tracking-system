import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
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

function GoogleG() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [sent, setSent] = useState(false);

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
    const normalizedEmail = email.trim().toLowerCase();
    const emailRedirectTo = window.location.origin + "/auth";
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) toast.error(error.message);
    } else {
      const { error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: { emailRedirectTo, data: { full_name: name.trim() } },
      });
      if (error) toast.error(error.message);
      else setSent(true);
    }
    setBusy(false);
  }

  async function resendConfirmation() {
    setResending(true);
    const normalizedEmail = email.trim().toLowerCase();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: normalizedEmail,
      options: { emailRedirectTo: window.location.origin + "/auth" },
    });
    if (error) toast.error(error.message);
    else toast.success("Confirmation email sent.");
    setResending(false);
  }

  function switchMode() {
    setSent(false);
    setMode(mode === "in" ? "up" : "in");
  }

  async function social(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin + "/auth" });
    if (result.error) toast.error("Sign-in didn't complete. Please try again.");
  }

  return (
    <div className="app-content grid min-h-screen place-items-center bg-background px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex items-center justify-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground"><Sprout className="h-6 w-6" /></span><span className="font-display text-lg font-bold">Mother Rotation</span></div>
        <div className="rounded-lg border border-t-4 border-t-primary bg-card p-6 shadow-raised sm:p-8">
        <p className="font-mono text-[10px] text-muted-foreground">TEAM WORKSPACE</p>
        <h1 className="mt-3 text-2xl font-extrabold">{mode === "in" ? "Sign in" : "Create your account"}</h1>
        {sent ? (
          <>
            <p className="mt-4 text-sm text-muted-foreground">Check {email.trim()} for a confirmation link. If it does not arrive, resend it below.</p>
            <Button type="button" variant="outline" className="mt-4 w-full" disabled={resending} onClick={resendConfirmation}>
              {resending ? "Sending..." : "Resend confirmation email"}
            </Button>
            <Button type="button" variant="link" className="mt-3 h-auto w-full whitespace-normal px-0 text-xs" onClick={switchMode}>
              Back to sign in
            </Button>
          </>
        ) : (
          <>
            <div className="mt-6 grid gap-2">
              <Button type="button" variant="outline" onClick={() => social("google")}>
                <GoogleG /> Continue with Google
              </Button>
              <Button type="button" variant="outline" onClick={() => social("lovable")}>
                <LovableMark /> Continue with Lovable
              </Button>
            </div>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" /></div>
            <form onSubmit={submit} className="grid gap-3">
              {mode === "up" && (
                <div className="grid gap-1.5"><Label htmlFor="name">Your name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              )}
              <div className="grid gap-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div className="grid gap-1.5"><Label htmlFor="password">Password</Label><Input id="password" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
              <Button type="submit" disabled={busy} className="mt-2">{mode === "in" ? "Sign in" : "Create account"}<ArrowRight /></Button>
            </form>
            <Button type="button" variant="link" className="mt-4 h-auto w-full whitespace-normal px-0 text-xs" onClick={switchMode}>
              {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
            </Button>
          </>
        )}
        </div>
      </div>
    </div>
  );
}
