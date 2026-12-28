import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/assets/shivam-logo.png";

function AuthPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav("/admin/dashboard" );
    });
  }, [nav]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      // Try sign-in first
      let { data, error } = await supabase.auth.signInWithPassword({ email, password });
      // If account doesn't exist, try sign-up (only succeeds while signup is open & first admin slot is free)
      if (error && /invalid/i.test(error.message)) {
        const signUp = await supabase.auth.signUp({ email, password });
        if (signUp.error) throw signUp.error;
        const after = await supabase.auth.signInWithPassword({ email, password });
        if (after.error) throw after.error;
        data = after.data;
      } else if (error) throw error;

      // Attempt to claim admin (first-time only)
      try { await supabase.rpc("claim_admin"); } catch { /* ignore */ }

      // Verify admin role
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user!.id);
      const isAdmin = (roles ?? []).some((r) => r.role === "admin");
      if (!isAdmin) {
        await supabase.auth.signOut();
        throw new Error("This account is not an admin.");
      }
      toast.success("Welcome back!");
      nav("/admin/dashboard" );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4" style={{ background: "var(--gradient-hero)" }}>
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-3xl bg-card p-8 shadow-[var(--shadow-elegant)]">
        <div className="flex items-center gap-3 mb-6">
          <img src={logo} alt="" className="h-12 w-12" />
          <div>
            <h1 className="font-bold">Admin Sign-In</h1>
            <p className="text-xs text-muted-foreground">Yugan Lucky Centre</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <Button type="submit" disabled={busy} className="w-full rounded-full">
            {busy ? "Signing in…" : "Sign In"}
          </Button>
        </div>
        <p className="mt-6 text-[11px] text-muted-foreground flex items-start gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          First admin sign-in creates and claims the admin account automatically.
        </p>
      </form>
    </div>
  );
}
export default AuthPage;
