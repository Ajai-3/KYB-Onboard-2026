import { CheckCircle2, Circle, Clock3, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApplicationStatus, BusinessApplication } from "@/features/business/types";

const eventLabels: Record<ApplicationStatus, string> = {
  DRAFT: "Draft created",
  SUBMITTED: "Application submitted",
  PROCESSING: "Document verification started",
  AI_REVIEWED: "AI analysis completed; ready for human decision",
  APPROVED: "Application approved",
  REJECTED: "Application rejected",
  PROCESSING_FAILED: "Verification or AI analysis needs attention",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    year: "numeric", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  });
}

export function DecisionHistoryPanel({ application }: { application: BusinessApplication }) {
  const events = [...application.history].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  return (
    <Card className="border-midnight-20/70 bg-white text-midnight shadow-sm ring-0">
      <CardHeader className="px-5 pb-0 sm:px-6"><CardTitle>Decision history</CardTitle></CardHeader>
      <CardContent className="px-5 pt-4 sm:px-6">
        {events.length ? <ol className="relative ml-2 space-y-0 border-l border-midnight-20 pl-6">
          {events.map((item, index) => {
            const isFinal = item.status === "APPROVED" || item.status === "REJECTED";
            const Icon = item.status === "APPROVED" ? CheckCircle2 : item.status === "REJECTED" ? XCircle : index === events.length - 1 ? Clock3 : Circle;
            const iconColor = item.status === "APPROVED" ? "text-emerald-700" : item.status === "REJECTED" ? "text-red-700" : "text-midnight-60";
            return <li key={`${item.status}-${item.createdAt}`} className="relative pb-5 last:pb-0">
              <span className={`absolute -left-[33px] top-0.5 flex size-4 items-center justify-center rounded-full bg-white ${iconColor}`}><Icon className="size-4" aria-hidden="true" /></span>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className={`text-sm font-semibold ${isFinal ? iconColor : "text-midnight"}`}>{eventLabels[item.status]}</p>
                <time className="inline-flex items-center gap-1.5 text-xs text-midnight-60"><Clock3 className="size-3.5" aria-hidden="true" />{formatDate(item.createdAt)}</time>
              </div>
              {item.status === "PROCESSING_FAILED" && application.processing?.message === "AI_ANALYSIS_UNAVAILABLE" && <p className="mt-1 text-xs text-amber-800">AI analysis did not complete. Field comparisons are available for manual review.</p>}
            </li>;
          })}
        </ol> : <p className="text-sm text-midnight-60">No history events recorded yet.</p>}
        {application.decision?.reason && <div className={`mt-5 rounded-ds-sm border p-4 ${application.decision.outcome === "REJECTED" ? "border-red-200 bg-red-50" : "border-midnight-20 bg-snow"}`}>
          <p className="text-xs font-semibold uppercase tracking-wide text-midnight-60">{application.decision.outcome === "REJECTED" ? "Rejection reason" : "Decision note"}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-midnight-80">{application.decision.reason}</p>
        </div>}
      </CardContent>
    </Card>
  );
}
