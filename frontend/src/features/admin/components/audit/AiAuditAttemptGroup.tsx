import type { AiReviewAuditEvent } from "../../hooks/useAdminAiReviewAudit";
import { AiAuditEventCard } from "./AiAuditEventCard";

function getAttemptOutcome(events: AiReviewAuditEvent[]) {
  if (events.some((event) => event.step === "REVIEW_SAVE" && event.outcome === "COMPLETED")) {
    return { label: "Review saved", style: "border-emerald-200 bg-emerald-50 text-emerald-800" };
  }
  if (events.some((event) => event.outcome === "RETRY_SCHEDULED")) {
    return { label: "Retry scheduled", style: "border-amber-200 bg-amber-50 text-amber-900" };
  }
  if (events.some((event) => event.outcome === "FAILED")) {
    return { label: "Failed", style: "border-red-200 bg-red-50 text-red-800" };
  }
  return { label: "In progress", style: "border-blue-200 bg-blue-50 text-blue-800" };
}

export function AiAuditAttemptGroup({ attempt, events }: { attempt: number; events: AiReviewAuditEvent[] }) {
  const outcome = getAttemptOutcome(events);
  const chronologicalEvents = [...events].sort((left, right) => Date.parse(left.createdAt) - Date.parse(right.createdAt));

  return (
    <section className="rounded-ds-sm border border-midnight-20/70 bg-snow/60 p-2.5 sm:p-3" aria-labelledby={`audit-attempt-${attempt}`}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-midnight-20/70 pb-2">
        <div>
          <h2 id={`audit-attempt-${attempt}`} className="text-sm font-semibold text-midnight">Attempt {attempt}</h2>
          <p className="mt-0.5 text-[11px] text-midnight-60">{events.length} steps</p>
        </div>
        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${outcome.style}`}>{outcome.label}</span>
      </header>
      <ol className="mt-2 space-y-2" aria-label={`Steps for attempt ${attempt}`}>
        {chronologicalEvents.map((event) => <li key={event.id}><AiAuditEventCard event={event} /></li>)}
      </ol>
    </section>
  );
}
