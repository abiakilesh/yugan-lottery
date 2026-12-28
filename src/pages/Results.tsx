import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Download } from "lucide-react";
import { format } from "date-fns";
import { PublicLayout } from "@/components/public-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getPublishedResults } from "@/lib/results";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 12;

function ResultsPage() {
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["results", search, date],
    queryFn: () =>
      getPublishedResults({
        search: search || undefined,
        date: date || undefined,
      }),
  });

  const total = data?.length ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = data?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? [];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
        <h1 className="text-3xl sm:text-4xl font-bold">Kerala Lottery Results</h1>
        <p className="text-muted-foreground mt-2">Search past published results by name or draw date.</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search lottery name…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 rounded-full"
            />
          </div>
          <Input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
            className="rounded-full"
          />
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => {
              setSearch("");
              setDate("");
              setPage(1);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
              ))
            : current.map((r) => (
                <article key={r.id} className="rounded-2xl border bg-card overflow-hidden flex flex-col">
                  <div className="aspect-[3/4] bg-muted">
                    {r.image_url ? (
                      <img src={r.image_url} alt={r.lottery_name} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="h-full grid place-items-center text-xs text-muted-foreground">No image</div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(r.draw_date), "dd MMM yyyy")}
                    </div>
                    <h3 className="font-semibold mt-1 truncate">{r.lottery_name}</h3>
                    <div className="text-xs text-primary">{r.lottery_code}</div>
                    {r.pdf_url && (
                      <a href={r.pdf_url} target="_blank" rel="noopener noreferrer" className="mt-3">
                        <Button size="sm" variant="outline" className="w-full rounded-full">
                          <Download className="mr-1.5 h-3.5 w-3.5" /> PDF
                        </Button>
                      </a>
                    )}
                  </div>
                </article>
              ))}
        </div>

        {!isLoading && total === 0 && (
          <div className="rounded-2xl border border-dashed py-16 text-center text-muted-foreground mt-6">
            No results match your search.
          </div>
        )}

        {pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
            <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages}>Next</Button>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
export default ResultsPage;
