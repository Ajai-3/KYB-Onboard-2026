import { useState } from "react";
import { RefreshCw } from "lucide-react";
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
  const { data: applications = [], isLoading, isError, refetch, isFetching } = useBusinessApplications();
  const { filter, setFilter, search, setSearch, filtered, counts } = useBusinessApplicationFilters(applications);
  const [selectedId, setSelectedId] = useState<string>();
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0];
  const detailQuery = useBusinessApplication(selected?.id);
  const application = detailQuery.data ?? selected;
  return <main className="mx-auto max-w-6xl px-3 py-3 sm:px-4 sm:py-4">
    <section className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[0.65rem] font-semibold uppercase leading-3 tracking-[0.18em] text-midnight-60">BUSINESS VERIFICATION</p><h1 className="mt-0 text-lg font-semibold leading-tight tracking-tight sm:text-xl">Your business verifications</h1><p className="mt-0 max-w-2xl text-xs leading-4 text-midnight-60">Review the details and current status of each submitted verification.</p></div><Button size="sm" variant="outline" className="rounded-full border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={isFetching ? "animate-spin" : ""}/> Refresh</Button></section>
    <BusinessApplicationMetrics counts={counts} loading={isLoading}/>
    <section className="mt-4 grid items-start gap-4 lg:grid-cols-[0.92fr_1.08fr]"><Card className="overflow-hidden border border-midnight-20 bg-white text-midnight shadow-sm ring-0 gap-0 py-0"><CardHeader className="border-b border-midnight-20 px-4 py-3 sm:px-5 sm:py-4"><BusinessApplicationFilters filter={filter} setFilter={setFilter} search={search} setSearch={setSearch} count={filtered.length}/></CardHeader><BusinessApplicationList applications={filtered} selectedId={application?.id} onSelect={setSelectedId} loading={isLoading} error={isError} onRetry={() => void refetch()}/></Card><BusinessApplicationDetails application={application} loading={detailQuery.isLoading}/></section>
  </main>;
}
