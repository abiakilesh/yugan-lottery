import { Link } from 'react-router-dom';
import { Instagram, Facebook, Phone, MapPin } from "lucide-react";
import { SITE } from "@/lib/site";
import logo from "@/assets/shivam-logo.png";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img src={logo} alt="" className="h-12 w-12 object-contain" />
              <div>
                <div className="text-lg font-bold">{SITE.name}</div>
                <div className="text-xs opacity-80">Agency License No. {SITE.license}</div>
              </div>
            </div>
            <p className="mt-4 text-sm opacity-80 max-w-md">
              Kerala Government Authorized lottery distributor. Daily Kerala lottery
              result updates and prize claim assistance.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm opacity-80">
              {[
                { to: "/", l: "Home" },
                { to: "/today", l: "Today's Result" },
                { to: "/results", l: "Lottery Results" },
                { to: "/about", l: "About" },
                { to: "/contact", l: "Contact" },
              ].map((i) => (
                <li key={i.to}>
                  <Link to={i.to} className="hover:opacity-100 hover:underline">
                    {i.l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Contact</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 mt-0.5" /> {SITE.phone}</li>
              <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5" /><span>{SITE.address.line1}, {SITE.address.line2}, {SITE.address.line3}</span></li>
            </ul>
            <div className="mt-4 flex gap-3">
              <a href={SITE.instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer" className="rounded-full p-2 bg-white/10 hover:bg-white/20"><Instagram className="h-4 w-4" /></a>
              <a href={SITE.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer" className="rounded-full p-2 bg-white/10 hover:bg-white/20"><Facebook className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-xs opacity-70 space-y-2">
          <p>
            <strong>Disclaimer:</strong> We are a Kerala Government Authorized Lottery
            Distributor. Official Kerala Lottery Results are published by Kerala State
            Lotteries. Please verify all winning numbers from{" "}
            <a href={SITE.officialResults} target="_blank" rel="noopener noreferrer" className="underline">
              {SITE.officialResults}
            </a>.
          </p>
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}