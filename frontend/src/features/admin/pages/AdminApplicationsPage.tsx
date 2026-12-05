import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminApplications } from "../hooks/useAdminApplications";
import { ApplicationQueueFilters } from "../components/queue/ApplicationQueueFilters";
import { ApplicationQueueList } from "../components/queue/ApplicationQueueList";
import type { ApplicationStatus } from "@/features/business/types";

export default function AdminApplicationsPage() {
  const [status, setStatus] = useState<ApplicationStatus | "ALL">("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, refetch, isFetching } = useAdminApplications(status, page, search);
  const applications = data?.applications ?? [];
  const pageInfo = data?.pageInfo;

  return (
    <main className="w-full py-5 sm:py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-midnight-80">Reviewer workspace</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-midnight sm:text-4xl">Business applications</h1>
          <p className="mt-1 text-sm text-midnight-80 sm:text-base">Review submitted business details and supporting evidence.</p>
        </div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching} className="h-10 gap-2 border-midnight-20 bg-white px-4 text-midnight hover:bg-midnight-20/40">
          <RefreshCw className={isFetching ? "animate-spin" : ""} />
          Refresh queue
        </Button>
      </div>

      <Card className="mt-5 w-full overflow-visible border border-midnight-20/70 bg-white text-midnight shadow-sm ring-0">
        <CardHeader className="gap-3 border-b border-midnight-20/60 px-3 py-3.5 sm:px-4 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg font-semibold text-midnight">Application queue</CardTitle>
            <span className="text-sm text-midnight-60">{pageInfo?.total ?? "—"} {pageInfo?.total === 1 ? "application" : "applications"}</span>
          </div>
          <ApplicationQueueFilters status={status} onStatusChange={(value) => { setStatus(value); setPage(1); }} counts={data?.statusCounts ?? { ALL: 0, SUBMITTED: 0, PROCESSING: 0, AI_REVIEWED: 0, PROCESSING_FAILED: 0, APPROVED: 0, REJECTED: 0, DRAFT: 0 }} search={searchInput} onSearchChange={setSearchInput} />
        </CardHeader>
        <ApplicationQueueList items={applications} page={page} loading={isLoading || isFetching && !data} error={isError} />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-midnight-20/60 px-3 py-3 sm:px-4">
          <p className="text-sm text-midnight-60">{pageInfo?.total ? `Showing ${(page - 1) * 5 + 1}–${Math.min(page * 5, pageInfo.total)} of ${pageInfo.total}` : "No applications to show"}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((current) => Math.max(1, current - 1))} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40"><ChevronLeft /> Previous</Button>
            <span className="min-w-20 text-center text-sm text-midnight-80">Page {page} of {pageInfo?.totalPages ?? 1}</span>
            <Button variant="outline" size="sm" disabled={!pageInfo || page >= pageInfo.totalPages || isFetching} onClick={() => setPage((current) => current + 1)} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40">Next <ChevronRight /></Button>
          </div>
        </div>
      </Card>
    </main>
  );
}
