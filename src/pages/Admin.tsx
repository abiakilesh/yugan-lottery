import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LayoutDashboard, FileText, Settings, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import logo from "@/assets/shivam-logo.png";
import { cn } from "@/lib/utils";

const menu = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/results", label: "Daily Results", icon: FileText },
  { to: "/admin/settings", label: "Website Settings", icon: Settings },
] as const;

function AdminLayout() {
  const nav = useNavigate();
  const path = useLocation().pathname;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        nav("/auth" );
        return;
      }
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.session.user.id);
      const isAdmin = (roles ?? []).some((r) => r.role === "admin");
      if (!isAdmin) {
        await supabase.auth.signOut();
        nav("/auth" );
        return;
      }
      if (active) setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [nav]);

  async function logout() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    nav("/auth" );
  }

  if (!ready)
    return (
      <div className="min-h-screen grid place-items-center text-muted-foreground text-sm">
        Loading…
      </div>
    );

  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
        <div className="p-5 flex items-center gap-3 border-b border-sidebar-border">
          <img src={logo} alt="" className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-bold text-sm">Shivam Admin</div>
            <div className="text-[10px] opacity-70">P-8047</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {menu.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                path === m.to
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "hover:bg-sidebar-accent",
              )}
            >
              <m.icon className="h-4 w-4" /> {m.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <Button onClick={logout} variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent">
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between border-b bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="h-8 w-8" />
            <span className="font-bold">Admin</span>
          </div>
          <Button size="sm" variant="ghost" onClick={logout}><LogOut className="h-4 w-4" /></Button>
        </header>
        <nav className="md:hidden flex gap-1 overflow-x-auto p-2 bg-card border-b">
          {menu.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium",
                path === m.to ? "bg-primary text-primary-foreground" : "bg-muted",
              )}
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 p-4 sm:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export default AdminLayout;
