import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { useBusinessApplication } from "../hooks/useBusinessApplication";
import { useBusinessApplications } from "../hooks/useBusinessApplications";
import { useBusinessApplicationFilters } from "../hooks/useBusinessApplicationFilters";
import { BusinessApplicationMetrics } from "../components/tracking/BusinessApplicationMetrics";
import { BusinessApplicationFilters } from "../components/tracking/BusinessApplicationFilters";
import { BusinessApplicationList } from "../components/tracking/BusinessApplicationList";
import { BusinessApplicationDetails } from "../components/tracking/BusinessApplicationDetails";

export default function BusinessApplicationsPage() {
  const { filter, setFilter, search, setSearch } = useBusinessApplicationFilters();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } = useBusinessApplications(page, filter, search);
  const applications = data?.applications ?? [];
  const totalPages = data?.pageInfo?.totalPages ?? 1;
  const firstVisiblePage = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => firstVisiblePage + index,
  );
  useEffect(() => setPage(1), [filter, search]);
  const [selectedId, setSelectedId] = useState<string>();
  const selected = applications.find((item) => item.id === selectedId) ?? applications[0];
  const detailQuery = useBusinessApplication(selected?.id);
  const application = detailQuery.data ?? selected;
  return <main className="mx-auto max-w-6xl px-3 py-3 sm:px-4 sm:py-4">
    <section className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[0.65rem] font-semibold uppercase leading-3 tracking-[0.18em] text-midnight-60">BUSINESS VERIFICATION</p><h1 className="mt-0 text-lg font-semibold leading-tight tracking-tight sm:text-xl">Your business verifications</h1><p className="mt-0 max-w-2xl text-xs leading-4 text-midnight-60">Review the details and current status of each submitted verification.</p></div><Button size="sm" variant="outline" className="rounded-full border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={isFetching ? "animate-spin" : ""}/> Refresh</Button></section>
    <BusinessApplicationMetrics counts={data?.statusCounts ?? { all: 0, review: 0, verified: 0 }} loading={isLoading}/>
    <section className="mt-4 grid items-start gap-4 lg:grid-cols-[0.92fr_1.08fr]"><Card className="overflow-hidden border border-midnight-20 bg-white text-midnight shadow-sm ring-0 gap-0 py-0"><CardHeader className="border-b border-midnight-20 px-4 py-3 sm:px-5 sm:py-4"><BusinessApplicationFilters filter={filter} setFilter={setFilter} search={search} setSearch={setSearch} count={data?.pageInfo.total ?? 0}/></CardHeader><BusinessApplicationList applications={applications} selectedId={application?.id} onSelect={setSelectedId} loading={isLoading} error={isError} onRetry={() => void refetch()}/>{!isLoading && !isError && totalPages > 1 && <nav aria-label="Business verification pages" className="flex items-center justify-between border-t border-midnight-20 px-4 py-3"><Button variant="outline" size="sm" className="rounded-full border-midnight-20 !text-midnight disabled:opacity-50" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1 || isFetching}><ChevronLeft/>Previous</Button><div className="flex items-center gap-1">{pageNumbers.map((pageNumber) => <Button key={pageNumber} variant={pageNumber === page ? "default" : "ghost"} size="sm" className={`size-8 rounded-full p-0 ${pageNumber === page ? "bg-midnight !text-white" : "!text-midnight"}`} aria-current={pageNumber === page ? "page" : undefined} onClick={() => setPage(pageNumber)} disabled={isFetching}>{pageNumber}</Button>)}</div><Button variant="outline" size="sm" className="rounded-full border-midnight-20 bg-midnight !text-white hover:bg-midnight-80" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages || isFetching}>Next<ChevronRight/></Button></nav>}</Card><BusinessApplicationDetails application={application} loading={detailQuery.isLoading}/></section>
  </main>;
}
