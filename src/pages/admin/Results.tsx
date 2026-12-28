import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { Upload, Trash2, FileText, Image as ImageIcon, Eye, X, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAllAdminResults } from "@/lib/results";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const MAX = 5 * 1024 * 1024;

type Draft = {
  id?: string;
  draw_date: string;
  lottery_name: string;
  lottery_code: string;
  result_image: string | null;
  result_pdf: string | null;
  status: "draft" | "published";
};

const emptyDraft = (): Draft => ({
  draw_date: format(new Date(), "yyyy-MM-dd"),
  lottery_name: "",
  lottery_code: "",
  result_image: null,
  result_pdf: null,
  status: "draft",
});

function AdminResultsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "all"], queryFn: getAllAdminResults });
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [search, setSearch] = useState("");
  const imgInput = useRef<HTMLInputElement>(null);
  const pdfInput = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter((r) => r.lottery_name.toLowerCase().includes(q) || r.lottery_code.toLowerCase().includes(q));
  }, [data, search]);

  async function uploadFile(file: File, kind: "image" | "pdf") {
    if (file.size > MAX) {
      toast.error("File must be under 5 MB");
      return null;
    }
    const ext = file.name.split(".").pop();
    const path = `${kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("results").upload(path, file, { upsert: false });
    if (error) {
      toast.error(error.message);
      return null;
    }
    return path;
  }

  const saveMutation = useMutation({
    mutationFn: async (status: "draft" | "published") => {
      if (!draft.lottery_name || !draft.lottery_code || !draft.draw_date) {
        throw new Error("Date, name and code are required.");
      }
      const payload = { ...draft, status };
      if (draft.id) {
        const { error } = await supabase.from("lottery_results").update(payload).eq("id", draft.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("lottery_results").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: (_d, status) => {
      toast.success(status === "published" ? "Published — live on website" : "Draft saved");
      qc.invalidateQueries({ queryKey: ["admin", "all"] });
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["results"] });
      qc.invalidateQueries({ queryKey: ["home"] });
      setDraft(emptyDraft());
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("lottery_results").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin", "all"] });
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["results"] });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "draft" | "published" }) => {
      const { error } = await supabase.from("lottery_results").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "all"] });
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["results"] });
    },
  });

  const imgUrl = draft.result_image
    ? supabase.storage.from("results").getPublicUrl(draft.result_image).data.publicUrl
    : null;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Daily Results</h1>
      <p className="text-sm text-muted-foreground mb-6">Upload, edit, and publish Kerala lottery results.</p>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        {/* Form */}
        <div className="rounded-2xl bg-card border p-5 sm:p-6 h-fit">
          <h2 className="font-semibold mb-4">{draft.id ? "Edit Result" : "New Result"}</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="d">Draw Date</Label>
              <Input id="d" type="date" value={draft.draw_date} onChange={(e) => setDraft({ ...draft, draw_date: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="n">Lottery Name</Label>
              <Input id="n" placeholder="e.g. Suvarna Keralam" value={draft.lottery_name} onChange={(e) => setDraft({ ...draft, lottery_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="c">Lottery Code</Label>
              <Input id="c" placeholder="e.g. SK-12" value={draft.lottery_code} onChange={(e) => setDraft({ ...draft, lottery_code: e.target.value })} />
            </div>

            {/* Image */}
            <div>
              <Label>Result Image (max 5 MB)</Label>
              {imgUrl ? (
                <div className="relative mt-1.5 rounded-xl overflow-hidden border">
                  <img src={imgUrl} alt="" className="w-full" />
                  <button onClick={() => setDraft({ ...draft, result_image: null })} className="absolute top-2 right-2 rounded-full bg-black/60 text-white p-1">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => imgInput.current?.click()}
                  className="mt-1.5 w-full rounded-xl border-2 border-dashed p-6 text-center hover:bg-muted transition"
                >
                  <ImageIcon className="h-6 w-6 mx-auto text-muted-foreground" />
                  <div className="text-sm mt-2">Click or drop image</div>
                </button>
              )}
              <input
                ref={imgInput}
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const path = await uploadFile(f, "image");
                  if (path) setDraft((d) => ({ ...d, result_image: path }));
                }}
              />
            </div>

            {/* PDF */}
            <div>
              <Label>PDF (optional)</Label>
              {draft.result_pdf ? (
                <div className="mt-1.5 flex items-center justify-between rounded-xl border p-3 text-sm">
                  <span className="flex items-center gap-2 truncate"><FileText className="h-4 w-4" /> Uploaded</span>
                  <button onClick={() => setDraft({ ...draft, result_pdf: null })}><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => pdfInput.current?.click()}
                  className="mt-1.5 w-full rounded-xl border-2 border-dashed p-4 text-center hover:bg-muted transition text-sm"
                >
                  <FileText className="h-5 w-5 mx-auto text-muted-foreground" />
                  <div className="mt-1.5">Upload PDF</div>
                </button>
              )}
              <input
                ref={pdfInput}
                type="file"
                accept="application/pdf"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const path = await uploadFile(f, "pdf");
                  if (path) setDraft((d) => ({ ...d, result_pdf: path }));
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => saveMutation.mutate("published")} disabled={saveMutation.isPending} className="flex-1 rounded-full">
                <Upload className="mr-2 h-4 w-4" /> Publish
              </Button>
              <Button onClick={() => saveMutation.mutate("draft")} disabled={saveMutation.isPending} variant="outline" className="rounded-full">
                Save Draft
              </Button>
              {draft.id && (
                <Button onClick={() => setDraft(emptyDraft())} variant="ghost" className="rounded-full">Cancel</Button>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl bg-card border overflow-hidden min-w-0">
          <div className="flex items-center gap-2 p-4 border-b">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="pl-9 rounded-full" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Code</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-3 py-2 whitespace-nowrap">{format(new Date(r.draw_date), "dd MMM yyyy")}</td>
                    <td className="px-3 py-2 font-medium">{r.lottery_name}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.lottery_code}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${r.status === "published" ? "bg-accent/30" : "bg-muted"}`}>{r.status}</span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-1">
                        {r.image_url && (
                          <a href={r.image_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-muted" aria-label="View image"><Eye className="h-4 w-4" /></a>
                        )}
                        <button
                          onClick={() => setDraft({
                            id: r.id, draw_date: r.draw_date, lottery_name: r.lottery_name,
                            lottery_code: r.lottery_code, result_image: r.result_image,
                            result_pdf: r.result_pdf, status: r.status,
                          })}
                          className="px-2 text-xs rounded-full bg-muted hover:bg-primary hover:text-primary-foreground"
                        >Edit</button>
                        <button
                          onClick={() => togglePublishMutation.mutate({ id: r.id, status: r.status === "published" ? "draft" : "published" })}
                          className="px-2 text-xs rounded-full bg-muted hover:bg-primary hover:text-primary-foreground"
                        >{r.status === "published" ? "Unpublish" : "Publish"}</button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <button className="p-1.5 rounded hover:bg-destructive hover:text-destructive-foreground" aria-label="Delete">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this result?</AlertDialogTitle>
                              <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteMutation.mutate(r.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-10 text-center text-muted-foreground">No results.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
export default AdminResultsPage;
