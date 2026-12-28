import { Link, useLocation } from 'react-router-dom';
import { useState } from "react";
import { Menu, X, UserCircle2 } from "lucide-react";
import logo from "@/assets/shivam-logo.png";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Home" },
  { to: "/today", label: "Today's Result" },
  { to: "/results", label: "Lottery Results" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = useLocation({ select: (s) => s.location.pathname });
  return (
    <header className="sticky top-0 z-40 w-full glass border-b">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img src={logo} alt="Yugan Lucky Centre" className="h-10 w-10 object-contain" />
          <span className="flex flex-col leading-tight">
            <span className="font-bold text-sm sm:text-base gradient-text">Yugan Lucky Centre</span>
            <span className="text-[10px] text-muted-foreground">Agency • P-10028</span>
          </span>
        </Link>
        <nav className="ml-auto hidden md:flex items-center gap-1">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-primary/10",
                path === n.to && "bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/auth"
            aria-label="Admin login"
            title="Admin login"
            className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition"
          >
            <UserCircle2 className="h-5 w-5" />
          </Link>
        </nav>
        <Link
          to="/auth"
          aria-label="Admin login"
          className="ml-auto md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <UserCircle2 className="h-5 w-5" />
        </Link>
        <button
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg hover:bg-muted"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t bg-background px-4 py-2">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className={cn(
                "block rounded-lg px-3 py-2.5 text-sm font-medium",
                path === n.to ? "bg-primary text-primary-foreground" : "hover:bg-muted",
              )}
            >
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}