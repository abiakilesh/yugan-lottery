import { useState } from "react";
import { Phone, MessageCircle, MapPin, Mail, Instagram, Facebook, Clock } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SITE } from "@/lib/site";

function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <h1 className="text-4xl font-bold">Get in touch</h1>
        <p className="mt-2 text-muted-foreground">We're here to help with tickets, results, and prize claims.</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            {[
              { i: Phone, l: "Phone", v: SITE.phone, href: SITE.phoneTel },
              { i: MessageCircle, l: "WhatsApp", v: SITE.whatsapp, href: SITE.whatsappLink },
              { i: MapPin, l: "Address", v: `${SITE.address.line1}, ${SITE.address.line2}, ${SITE.address.line3}` },
              { i: Clock, l: "Business Hours", v: "Mon–Sun · 8:00 AM – 9:00 PM" },
            ].map((c) => (
              <div key={c.l} className="rounded-2xl border bg-card p-5 flex gap-4">
                <div className="h-10 w-10 rounded-xl grid place-items-center shrink-0 text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                  <c.i className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">{c.l}</div>
                  {c.href ? (
                    <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-medium hover:underline break-words">{c.v}</a>
                  ) : (
                    <div className="font-medium break-words">{c.v}</div>
                  )}
                </div>
              </div>
            ))}
            <div className="flex gap-3">
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full p-3 bg-muted hover:bg-primary hover:text-primary-foreground transition"><Instagram className="h-5 w-5" /></a>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-full p-3 bg-muted hover:bg-primary hover:text-primary-foreground transition"><Facebook className="h-5 w-5" /></a>
            </div>

            <div className="rounded-2xl overflow-hidden border h-72">
              <iframe
                title="Map"
                className="w-full h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps?q=KSTC+Bus+Stand,Palakkad,Kerala&output=embed"
              />
            </div>
          </div>

          <form
            className="rounded-3xl border bg-card p-6 sm:p-8 space-y-4 h-fit"
            onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true);
              const fd = new FormData(e.currentTarget);
              const msg = `Hello, I'm ${fd.get("name")} (${fd.get("phone")}). ${fd.get("message")}`;
              const whatsappNumber = SITE.whatsapp.replace(/\D/g, "");
              window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank");
              toast.success("Opening WhatsApp to send your message…");
              setSubmitting(false);
              (e.target as HTMLFormElement).reset();
            }}
          >
            <h2 className="text-xl font-bold flex items-center gap-2"><Mail className="h-5 w-5 text-primary" /> Send a message</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input name="name" placeholder="Your name" required />
              <Input name="phone" placeholder="Phone" required />
            </div>
            <Textarea name="message" placeholder="How can we help?" rows={5} required />
            <Button type="submit" disabled={submitting} className="w-full rounded-full" size="lg">
              {submitting ? "Sending…" : "Send via WhatsApp"}
            </Button>
            <p className="text-xs text-muted-foreground">By submitting you agree to be contacted on the number provided.</p>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
export default ContactPage;
