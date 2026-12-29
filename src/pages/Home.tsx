import { Link } from 'react-router-dom';
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Phone, MessageCircle, ShieldCheck, Trophy, Clock, Users, Crown, Medal, MapPin } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
import { getPublishedResults } from "@/lib/results";
import shop1 from "@/assets/shop/shop-1.jpg";
import shop2 from "@/assets/shop/shop-2.jpg";
import bhagyathara from "@/assets/tickets/bhagyathara.jpg";
import sthreeSakthi from "@/assets/tickets/sthree-sakthi.jpg";
import dhanalakshmi from "@/assets/tickets/dhanalakshmi.jpg";
import karunyaPlus from "@/assets/tickets/karunya-plus.jpg";
import suvarnaKeralam from "@/assets/tickets/suvarna-keralam.jpg";
import samrudhi from "@/assets/tickets/samrudhi.jpg";
import christmasBumper from "@/assets/tickets/christmas.jpg";
import summerBumper from "@/assets/tickets/summer.jpg";
import vishuBumper from "@/assets/tickets/vishu.jpg";
import monsoonBumper from "@/assets/tickets/monsoon.jpg";
import thiruvonamBumper from "@/assets/tickets/thiruvonam.jpg";
import poojaBumper from "@/assets/tickets/pooja.jpg";

const DAILY_TICKETS = [
  { day: "Monday",    name: "Bhagyathara",   tagline: "Start your week with luck and prosperity",   image: bhagyathara },
  { day: "Tuesday",   name: "Sthree Sakthi", tagline: "Empowering women with fortune and strength", image: sthreeSakthi },
  { day: "Wednesday", name: "Dhanalakshmi",  tagline: "Goddess of wealth brings prosperity",        image: dhanalakshmi },
  { day: "Thursday",  name: "Karunya Plus",  tagline: "Blessings and compassion for all",           image: karunyaPlus },
  { day: "Friday",    name: "Suvarna Keralam", tagline: "Golden Kerala — golden fortune awaits",    image: suvarnaKeralam },
  { day: "Saturday",  name: "Karunya",       tagline: "Saturday's blessing of compassion",          image: karunyaPlus },
  { day: "Sunday",    name: "Samrudhi",      tagline: "Sunday prosperity for the whole family",     image: samrudhi },
];

const PRIZES = [
  { rank: "1st Prize", amount: "₹1 Crore",   color: "from-amber-400 to-yellow-500" },
  { rank: "2nd Prize", amount: "₹30 Lakhs",  color: "from-orange-400 to-orange-600" },
  { rank: "3rd Prize", amount: "₹5 Lakhs",   color: "from-rose-400 to-red-500" },
  { rank: "4th Prize", amount: "₹5,000",     color: "from-emerald-400 to-green-600" },
  { rank: "5th Prize", amount: "₹2,000",     color: "from-teal-400 to-cyan-600" },
  { rank: "6th Prize", amount: "₹1,000",     color: "from-sky-400 to-blue-600" },
  { rank: "7th Prize", amount: "₹500",       color: "from-yellow-400 to-blue-600" },
  { rank: "8th Prize", amount: "₹200",       color: "from-amber-400 to-blue-500" },
  { rank: "9th Prize", amount: "₹100",       color: "from-pink-400 to-rose-600" },
];

const BUMPER_TICKETS = [
  { name: "Christmas & New Year", tagline: "Celebrate the festive season with massive prizes", crore: "16 Crore", month: "January",  image: christmasBumper },
  { name: "Summer",               tagline: "Hot summer brings hot prizes",                     crore: "10 Crore", month: "March",    image: summerBumper },
  { name: "Vishu",                tagline: "Kerala's harvest festival special",                crore: "12 Crore", month: "April",    image: vishuBumper },
  { name: "Monsoon",              tagline: "The biggest prize pool of the year",               crore: "10 Crore", month: "June",     image: monsoonBumper },
  { name: "Thiruvonam",           tagline: "Onam festival special bumper",                     crore: "25 Crore", month: "August",   image: thiruvonamBumper },
  { name: "Pooja",                tagline: "Navaratri festival celebration",                   crore: "10 Crore", month: "October",  image: poojaBumper },
];

const BUMPER_COMPARISON = [
  { name: "Monsoon",    amount: "₹10 Crore", gradient: "from-yellow-500 to-blue-600" },
  { name: "Vishu",      amount: "₹12 Crore", gradient: "from-emerald-500 to-yellow-400" },
  { name: "Christmas",  amount: "₹16 Crore", gradient: "from-orange-400 to-rose-500" },
  { name: "Summer",     amount: "₹10 Crore", gradient: "from-amber-500 to-orange-600" },
  { name: "Thiruvonam", amount: "₹25 Crore", gradient: "from-rose-500 to-red-600" },
  { name: "Pooja",      amount: "₹10 Crore", gradient: "from-amber-400 to-blue-600" },
];

const SHOP_PHOTOS = [
  { src: shop1, alt: "Shivam Lottery Agency storefront in Gopalapuram Road, Kaiktti" },
  { src: shop2, alt: "Shivam Lottery Agency interior with bumper ticket display" },
];

function Index() {
  const { data: latest } = useQuery({
    queryKey: ["home", "latest"],
    queryFn: () => getPublishedResults({ limit: 4 }),
  });
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="absolute inset-0 opacity-30 pointer-events-none [background:radial-gradient(circle_at_20%_20%,oklch(0.78_0.16_82/.45),transparent_60%),radial-gradient(circle_at_80%_60%,oklch(0.58_0.2_255/.35),transparent_60%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-20 md:py-32 text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur px-4 py-1.5 text-xs font-medium">
            <ShieldCheck className="h-3.5 w-3.5" /> Agency License P-10028
          </div>
          <h1 className="mt-6 text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] max-w-4xl">
            Kerala Government Authorized <span className="block bg-gradient-to-r from-white to-primary-glow bg-clip-text text-transparent">Lottery Distributor</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            Trusted Kerala Lottery tickets, daily result updates and prize claim assistance — straight from our agency in Palakkad.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={SITE.whatsappLink} target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white">
                <MessageCircle className="mr-2 h-5 w-5" /> Book on WhatsApp
              </Button>
            </a>
            <a href={SITE.phoneTel}>
              <Button size="lg" variant="outline" className="rounded-full bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                <Phone className="mr-2 h-5 w-5" /> Call Now
              </Button>
            </a>
          </div>

          {/* Counters */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[
              { icon: Users, num: "50,000+", label: "Happy Customers" },
              { icon: ShieldCheck, num: "Govt.", label: "Authorized" },
              { icon: Clock, num: "Daily", label: "Result Updates" },
              { icon: Trophy, num: "100%", label: "Prize Claim Help" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-4 sm:p-5">
                <s.icon className="h-5 w-5 text-primary-glow" />
                <div className="mt-2 text-2xl sm:text-3xl font-bold">{s.num}</div>
                <div className="text-xs sm:text-sm opacity-80">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Daily Tickets */}
      <section className="relative py-20" style={{ background: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 text-white">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-extrabold">
              <span className="text-amber-400">Daily</span> Tickets
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-white/75">
              Every day brings new opportunities to win big. Choose from our selection of daily Kerala lottery tickets — drawn at 3 PM sharp. All tickets are government authorized and 100% genuine.
            </p>
            <p className="mt-3 text-emerald-300 text-sm inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4" /> Click "Buy Now" to contact us via WhatsApp for instant booking
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {DAILY_TICKETS.map((t) => (
              <article key={t.name} className="rounded-2xl bg-white/[0.06] backdrop-blur border border-white/10 overflow-hidden hover:border-amber-400/50 hover:-translate-y-1 transition">
                <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                  <img src={t.image} alt={`${t.name} Kerala lottery ticket — ${t.day}`} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute top-3 left-3 rounded-md bg-black/60 backdrop-blur px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">{t.day}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg">{t.name}</h3>
                  <p className="text-xs text-white/70 mt-1 min-h-[2.5em]">{t.tagline}</p>
                  <div className="mt-4 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 text-center py-2 font-bold text-slate-900">1 Crore</div>
                  <div className="mt-2 text-center text-xs text-white/60 inline-flex items-center justify-center gap-1.5 w-full"><Clock className="h-3.5 w-3.5" /> Draw: 3 PM</div>
                  <a href={SITE.whatsappLink} target="_blank" rel="noopener noreferrer" className="mt-3 block rounded-full border border-white/30 bg-white/5 hover:bg-white/15 text-center py-2 text-sm font-medium">
                    Buy Now
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Daily Prize Structure */}
          <div className="mt-16 rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-10">
            <h3 className="text-center text-2xl sm:text-3xl font-bold mb-8">🏆 Daily Prize Structure</h3>
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3">
              {PRIZES.map((p) => (
                <div key={p.rank} className={`rounded-2xl bg-gradient-to-br ${p.color} p-5 text-center text-white shadow-lg`}>
                  <Medal className="h-6 w-6 mx-auto opacity-90" />
                  <div className="mt-2 font-semibold text-sm opacity-90">{p.rank}</div>
                  <div className="mt-1 text-2xl font-extrabold">{p.amount}</div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-white/60 mt-6">Plus thousands more prizes ranging from ₹50 to ₹5,000 for lucky winners!</p>
          </div>
        </div>
      </section>

      {/* Bumper Tickets */}
      <section
        className="relative py-20 text-white"
        style={{ background: "linear-gradient(135deg, oklch(0.27 0.07 255), oklch(0.34 0.09 78), oklch(0.21 0.06 255))" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-extrabold">
              <span className="text-amber-400">Bumper</span> Tickets
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-white/75">
              Mega prizes up to 25 Crores! These special bumper lotteries are drawn every two months and offer life-changing opportunities.
            </p>
            <p className="mt-3 text-emerald-300 text-sm inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4" /> Click "Buy Now" to contact us via WhatsApp for instant booking
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BUMPER_TICKETS.map((t) => (
              <article key={t.name} className="rounded-2xl bg-white/[0.06] backdrop-blur border border-white/10 overflow-hidden hover:border-amber-400/50 hover:-translate-y-1 transition">
                <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                  <img src={t.image} alt={`${t.name} Bumper Kerala lottery ticket`} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute top-3 left-3 rounded-md bg-amber-500 text-slate-900 px-2 py-0.5 text-[11px] font-bold shadow">₹{t.crore}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg">{t.name}</h3>
                  <p className="text-xs text-white/70 mt-1 min-h-[2.5em]">{t.tagline}</p>
                  <div className="mt-4 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 text-center py-2 font-bold text-slate-900">{t.crore}</div>
                  <div className="mt-2 text-center text-xs text-white/60 inline-flex items-center justify-center gap-1.5 w-full"><Clock className="h-3.5 w-3.5" /> {t.month}</div>
                  <a href={SITE.whatsappLink} target="_blank" rel="noopener noreferrer" className="mt-3 block rounded-full border border-white/30 bg-white/5 hover:bg-white/15 text-center py-2 text-sm font-medium">
                    Buy Now
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Bumper Prize Comparison */}
          <div className="mt-16 rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-10">
            <h3 className="text-center text-2xl sm:text-3xl font-bold mb-8">🏆 Bumper Prize Comparison</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BUMPER_COMPARISON.map((b) => (
                <div key={b.name} className={`rounded-2xl bg-gradient-to-br ${b.gradient} p-6 text-center text-white shadow-lg`}>
                  <Crown className="h-6 w-6 mx-auto opacity-90" />
                  <div className="mt-2 font-semibold opacity-95">{b.name}</div>
                  <div className="mt-2 text-3xl font-extrabold">{b.amount}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Shop Gallery
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold">Visit Our <span className="gradient-text">Agency</span></h2>
          <p className="text-muted-foreground mt-3 inline-flex items-center gap-2"><MapPin className="h-4 w-4" /> Gopalapuram Road, Kaiktti — Agency Code P-8047</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {SHOP_PHOTOS.map((p) => (
            <div key={p.src} className="group relative rounded-3xl overflow-hidden shadow-[var(--shadow-soft)] aspect-[4/3]">
              <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5">
                <p className="text-white text-sm font-medium">{p.alt}</p>
              </div>
            </div>
          ))}
        </div>
      </section> */}

      {/* Latest results preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold">Latest Results</h2>
            <p className="text-muted-foreground mt-1">Freshly published Kerala lottery results.</p>
          </div>
          <Link to="/results" className="text-primary font-medium text-sm inline-flex items-center gap-1">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(latest ?? []).slice(0, 4).map((r) => (
            <Link key={r.id} to="/today" className="group rounded-2xl border bg-card p-4 hover:shadow-[var(--shadow-soft)] transition">
              <div className="aspect-[3/4] rounded-xl bg-muted overflow-hidden mb-3">
                {r.image_url ? (
                  <img src={r.image_url} alt={r.lottery_name} className="h-full w-full object-cover group-hover:scale-105 transition" loading="lazy" />
                ) : (
                  <div className="h-full grid place-items-center text-xs text-muted-foreground">No image</div>
                )}
              </div>
              <div className="text-xs text-muted-foreground">{new Date(r.draw_date).toLocaleDateString("en-IN")}</div>
              <div className="font-semibold truncate">{r.lottery_name}</div>
              <div className="text-xs text-primary mt-1">{r.lottery_code}</div>
            </Link>
          ))}
          {(!latest || latest.length === 0) && (
            <div className="col-span-full text-center text-muted-foreground py-12 rounded-2xl border border-dashed">
              Results will appear here once published by the admin.
            </div>
          )}
        </div>
      </section>

      {/* Why us */}
      <section className="bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
          <h2 className="text-3xl font-bold text-center">Why thousands trust us</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { t: "Government Authorized", d: "Agency License P-8047 — genuine Kerala State Lottery tickets only." },
              { t: "Daily Result Updates", d: "Published the moment Kerala State Lotteries declares the result." },
              { t: "Prize Claim Assistance", d: "We guide you end-to-end through the official prize claim process." },
            ].map((c) => (
              <div key={c.t} className="rounded-2xl glass p-6">
                <div className="h-10 w-10 rounded-xl grid place-items-center text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-lg">{c.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export default Index;
