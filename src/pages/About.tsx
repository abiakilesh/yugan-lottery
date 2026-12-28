import { ShieldCheck, BadgeCheck, Users, Trophy, Clock, Heart } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";

const reasons = [
  { i: ShieldCheck, t: "Government Authorized", d: "Officially licensed Kerala State Lottery distributor." },
  { i: BadgeCheck, t: "Agency License P-10028", d: "Verifiable license issued by Kerala State Lotteries." },
  { i: Users, t: "Trusted by Thousands", d: "Serving customers across Palakkad and Kerala." },
  { i: Trophy, t: "Prize Claim Assistance", d: "Hands-on guidance through the official claim process." },
  { i: Clock, t: "Daily Result Updates", d: "Published the moment Kerala State Lotteries declares them." },
  { i: Heart, t: "Friendly Support", d: "Helpful, honest service on call and WhatsApp." },
];

function AboutPage() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
        <h1 className="text-4xl font-bold">About Yugan Lucky Centre</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Yugan Lucky Centre is a <strong>Kerala Government Authorized Lottery Distributor</strong> located in Palakkad.
        </p>
        <p className="mt-4 text-muted-foreground">
          We provide genuine Kerala State Lottery tickets and assist our customers with
          lottery result verification and prize claim guidance. Our agency operates under
          license number <strong>P-10028</strong>, issued by Kerala State Lotteries.
        </p>
      </section>

      <section className="bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
          <h2 className="text-2xl font-bold text-center">Why Choose Us</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((r) => (
              <div key={r.t} className="rounded-2xl glass p-6">
                <div className="h-10 w-10 rounded-xl grid place-items-center text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                  <r.i className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{r.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default AboutPage;
