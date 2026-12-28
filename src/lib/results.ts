import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type LotteryResult = Database["public"]["Tables"]["lottery_results"]["Row"];

const BUCKET = "results";

async function signedUrl(path: string | null) {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 7); // 7 days
  if (error) return null;
  return data?.signedUrl ?? null;
}

async function attachUrls<T extends { result_image: string | null; result_pdf: string | null }>(
  rows: T[],
) {
  return Promise.all(
    rows.map(async (r) => ({
      ...r,
      image_url: await signedUrl(r.result_image),
      pdf_url: await signedUrl(r.result_pdf),
    })),
  );
}

export async function getPublishedResults(opts?: {
  limit?: number;
  search?: string;
  date?: string;
  fromDate?: string;
}) {
  let q = supabase
    .from("lottery_results")
    .select("*")
    .eq("status", "published")
    .order("draw_date", { ascending: false });
  if (opts?.search) q = q.ilike("lottery_name", `%${opts.search}%`);
  if (opts?.date) q = q.eq("draw_date", opts.date);
  if (opts?.fromDate) q = q.gte("draw_date", opts.fromDate);
  if (opts?.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) throw error;
  return attachUrls(data ?? []);
}

export async function getResultByDate(date: string) {
  const { data, error } = await supabase
    .from("lottery_results")
    .select("*")
    .eq("status", "published")
    .eq("draw_date", date)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    image_url: await signedUrl(data.result_image),
    pdf_url: await signedUrl(data.result_pdf),
  };
}

export async function getAllAdminResults() {
  const { data, error } = await supabase
    .from("lottery_results")
    .select("*")
    .order("draw_date", { ascending: false });
  if (error) throw error;
  return attachUrls(data ?? []);
}