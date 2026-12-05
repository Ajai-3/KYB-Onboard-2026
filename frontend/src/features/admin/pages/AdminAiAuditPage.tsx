import { useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, ClipboardClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminApplication } from "../hooks/useAdminApplication";
import { useAdminAiReviewAudit } from "../hooks/useAdminAiReviewAudit";
import { AiAuditTimeline } from "../components/audit/AiAuditTimeline";

export default function AdminAiAuditPage() {
  const { applicationId } = useParams();
  const [page, setPage] = useState(1);
  const applicationQuery = useAdminApplication(applicationId);
  const application = applicationQuery.data;
  const auditQuery = useAdminAiReviewAudit(
    applicationId,
    page,
    application?.status === "SUBMITTED" || application?.status === "PROCESSING",
  );
  const audit = auditQuery.data;

  if (applicationQuery.isLoading || auditQuery.isLoading) return <main className="w-full py-8 text-midnight-60">Loading AI audit trail…</main>;
  if (applicationQuery.isError || auditQuery.isError || !application || !audit) return (
    <main className="w-full py-8"><Card className="border-midnight-20/70 bg-white text-midnight shadow-sm ring-0"><CardContent className="p-6"><p role="alert">The AI audit trail could not be loaded.</p></CardContent></Card></main>
  );

  return (
    <main className="w-full py-5 sm:py-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-ds-sm bg-lime-accent/25 text-midnight"><ClipboardClock className="size-5" /></span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-midnight-80">AI verification audit</p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-midnight sm:text-2xl">{application.businessName}</h1>
          <p className="mt-0.5 text-xs text-midnight-70">Step-by-step processing record · {audit.pageInfo.total} events</p>
        </div>
      </div>

      <section className="mt-5 space-y-3" aria-label="AI review audit events">
        <AiAuditTimeline events={audit.events} />
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-midnight-20/70 pt-4">
        <p className="text-sm text-midnight-60">Page {page} of {audit.pageInfo.totalPages}</p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || auditQuery.isFetching} onClick={() => setPage((value) => Math.max(1, value - 1))} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40"><ChevronLeft /> Previous</Button>
          <Button variant="outline" size="sm" disabled={page >= audit.pageInfo.totalPages || auditQuery.isFetching} onClick={() => setPage((value) => value + 1)} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40">Next <ChevronRight /></Button>
        </div>
      </div>
    </main>
  );
}
