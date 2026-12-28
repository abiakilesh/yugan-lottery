import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Settings = {
  id?: string;
  company_name: string;
  logo_url: string | null;
  phone: string;
  whatsapp: string;
  address: string;
  instagram: string | null;
  facebook: string | null;
  google_map: string | null;
  footer_text: string | null;
};

function SettingsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("website_settings").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data as Settings | null;
    },
  });
  const [form, setForm] = useState<Settings | null>(null);
  useEffect(() => { if (data) setForm(data); }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      if (!form) return;
      const { error } = await supabase.from("website_settings").update(form).eq("id", form.id!);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Settings saved");
      qc.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  if (!form) return <div className="text-muted-foreground">Loading…</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Website Settings</h1>
      <p className="text-sm text-muted-foreground mb-6">Edit publicly displayed business information.</p>
      <div className="rounded-2xl bg-card border p-6 max-w-2xl space-y-4">
        {([
          ["company_name", "Company Name", "text"],
          ["phone", "Phone", "text"],
          ["whatsapp", "WhatsApp", "text"],
          ["instagram", "Instagram URL", "url"],
          ["facebook", "Facebook URL", "url"],
          ["logo_url", "Logo URL", "url"],
          ["google_map", "Google Map embed URL", "url"],
        ] as const).map(([k, l, t]) => (
          <div key={k}>
            <Label htmlFor={k}>{l}</Label>
            <Input id={k} type={t} value={(form[k] as string | null) ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </div>
        ))}
        <div>
          <Label htmlFor="address">Address</Label>
          <Textarea id="address" rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="footer">Footer Text</Label>
          <Textarea id="footer" rows={2} value={form.footer_text ?? ""} onChange={(e) => setForm({ ...form, footer_text: e.target.value })} />
        </div>
        <Button onClick={() => save.mutate()} disabled={save.isPending} className="rounded-full">
          {save.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
export default SettingsPage;
