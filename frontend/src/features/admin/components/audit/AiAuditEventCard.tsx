import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiReviewAuditEvent } from "../../hooks/useAdminAiReviewAudit";

const outcomeStyles: Record<string, string> = {
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  STARTED: "border-blue-200 bg-blue-50 text-blue-800",
  FAILED: "border-red-200 bg-red-50 text-red-800",
  RETRY_SCHEDULED: "border-amber-200 bg-amber-50 text-amber-900",
  SKIPPED: "border-midnight-20 bg-snow text-midnight-70",
};

function formatLabel(value: string) {
  return value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AiAuditEventCard({ event }: { event: AiReviewAuditEvent }) {
  return (
    <Card className="gap-0 border-midnight-20/70 bg-white py-0 text-midnight shadow-sm ring-0">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-1">
        <CardTitle className="text-sm">{formatLabel(event.step)}</CardTitle>
        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${outcomeStyles[event.outcome] ?? "border-midnight-20 bg-snow text-midnight-70"}`}>{formatLabel(event.outcome)}</span>
      </CardHeader>
      <CardContent className="px-3 pt-1 pb-3">
        <p className="text-[13px] leading-5 text-midnight-80">{event.message}</p>
        <time className="mt-2 block text-[11px] text-midnight-60" dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString()}</time>
        {event.details && Object.keys(event.details).length > 0 && (
          <dl className="mt-2 grid gap-x-4 gap-y-1 rounded-ds-sm border border-midnight-20/70 bg-snow p-2.5 sm:grid-cols-2">
            {Object.entries(event.details).map(([key, value]) => (
              <div key={key} className="min-w-0">
                <dt className="text-[10px] font-medium text-midnight-60">{formatLabel(key)}</dt>
                <dd className="mt-0.5 break-words text-xs text-midnight">{String(value ?? "—")}</dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
    </Card>
  );
}
