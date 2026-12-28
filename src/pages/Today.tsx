import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { CalendarDays, Download, ExternalLink } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPublishedResults, getResultByDate } from "@/lib/results";
import { Skeleton } from "@/components/ui/skeleton";

function TodayPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const oneMonthAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");

  const { data: recent, isLoading: loadingRecent } = useQuery({
    queryKey: ["today", "recent"],
    queryFn: () => getPublishedResults({ limit: 5 }),
  });

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const activeDate = selectedDate ?? recent?.[0]?.draw_date ?? today;

  const { data: active, isLoading: loadingActive } = useQuery({
    queryKey: ["result", activeDate],
    queryFn: () => getResultByDate(activeDate),
    enabled: Boolean(activeDate),
  });

  const dateMin = oneMonthAgo;
  const dateMax = today;
  const heading = useMemo(() => {
    if (!active) return "Result";
    return `${active.lottery_name} — ${format(new Date(active.draw_date), "dd MMM yyyy")}`;
  }, [active]);

  return (
    <PublicLayout>
      <section className="bg-gradient-to-b from-primary/5 to-transparent">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <CalendarDays className="h-3.5 w-3.5" /> Updated daily
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold">Today's Kerala Lottery Result</h1>
            <p className="mt-2 text-muted-foreground text-sm">
              Official result published by Kerala State Lotteries. Always verify on the official site.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            {/* Main result */}
            <div className="rounded-3xl bg-card border shadow-[var(--shadow-soft)] p-4 sm:p-6">
              {loadingActive ? (
                <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
              ) : active ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="min-w-0">
                      <h2 className="text-xl font-bold truncate">{heading}</h2>
                      <p className="text-xs text-muted-foreground">Code: {active.lottery_code}</p>
                    </div>
                    {active.pdf_url && (
                      <a href={active.pdf_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="rounded-full">
                          <Download className="mr-2 h-4 w-4" /> Download PDF
                        </Button>
                      </a>
                    )}
                  </div>
                  <div className="rounded-2xl bg-muted overflow-hidden">
                    {active.image_url ? (
                      <img src={active.image_url} alt={heading} className="w-full h-auto" />
                    ) : (
                      <div className="aspect-[3/4] grid place-items-center text-muted-foreground text-sm">
                        No result image
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="aspect-[3/4] grid place-items-center text-center text-muted-foreground p-8">
                  <div>
                    <p className="font-medium">No published result for this date yet.</p>
                    <p className="text-xs mt-1">Pick another date from the sidebar.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-3">
              <div className="rounded-2xl glass p-4">
                <h3 className="text-sm font-semibold mb-3">Last 5 Days</h3>
                {loadingRecent ? (
                  <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-14 w-full rounded-xl" />
                    ))}
                  </div>
                ) : recent && recent.length > 0 ? (
                  <ul className="space-y-2">
                    {recent.map((r) => {
                      const isActive = r.draw_date === activeDate;
                      return (
                        <li key={r.id}>
                          <button
                            onClick={() => setSelectedDate(r.draw_date)}
                            className={`w-full text-left rounded-xl p-3 border transition flex items-center gap-3 ${
                              isActive
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-card hover:bg-primary/5"
                            }`}
                          >
                            <span className={`h-2 w-2 rounded-full ${isActive ? "bg-white" : "bg-accent"}`} />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs opacity-80">{format(new Date(r.draw_date), "dd/MM/yyyy")}</div>
                              <div className="font-semibold text-sm truncate">{r.lottery_name}</div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">No results yet.</p>
                )}
              </div>

              <div className="rounded-2xl bg-card border p-4">
                <label htmlFor="older" className="text-sm font-semibold">Select older date</label>
                <p className="text-xs text-muted-foreground mb-2">Last 30 days available.</p>
                <Input
                  id="older"
                  type="date"
                  min={dateMin}
                  max={dateMax}
                  value={selectedDate ?? ""}
                  onChange={(e) => setSelectedDate(e.target.value || null)}
                />
              </div>

              <a
                href="https://result.keralalotteries.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl border p-4 text-sm hover:bg-muted transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">Official Kerala Lotteries</span>
                  <ExternalLink className="h-4 w-4" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Verify winning numbers on the official Government site.
                </p>
              </a>
            </aside>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export default TodayPage;
