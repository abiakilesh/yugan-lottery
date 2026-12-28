import { Link } from 'react-router-dom';
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarDays, FileText, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllAdminResults } from "@/lib/results";

function DashboardPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const { data: all } = useQuery({ queryKey: ["admin", "all"], queryFn: getAllAdminResults });
  const total = all?.length ?? 0;
  const todayPub = all?.find((r) => r.draw_date === today && r.status === "published");
  const lastPublished = all?.find((r) => r.status === "published");

  const cards = [
    { i: CalendarDays, l: "Today", v: format(new Date(), "dd MMM yyyy") },
    { i: FileText, l: "Total Results", v: total },
    { i: todayPub ? CheckCircle2 : AlertCircle, l: "Today's Result", v: todayPub ? todayPub.lottery_name : "Pending" },
    { i: Upload, l: "Last Published", v: lastPublished ? format(new Date(lastPublished.draw_date), "dd MMM yyyy") : "—" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">At-a-glance view of today's publishing status.</p>
        </div>
        <Link to="/admin/results"><Button className="rounded-full"><Upload className="mr-2 h-4 w-4" /> Upload Today's Result</Button></Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.l} className="rounded-2xl bg-card border p-5">
            <c.i className="h-5 w-5 text-primary" />
            <div className="mt-3 text-xs text-muted-foreground">{c.l}</div>
            <div className="text-xl font-bold mt-1 truncate">{c.v}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-card border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="font-semibold">Recent Results</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Lottery</th>
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {(all ?? []).slice(0, 8).map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-4 py-2.5">{format(new Date(r.draw_date), "dd MMM yyyy")}</td>
                  <td className="px-4 py-2.5 font-medium">{r.lottery_name}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{r.lottery_code}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${r.status === "published" ? "bg-accent/20 text-foreground" : "bg-muted"}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
              {(!all || all.length === 0) && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">No results yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default DashboardPage;
