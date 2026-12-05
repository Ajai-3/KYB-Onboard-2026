import type { AiReviewAuditEvent } from "../../hooks/useAdminAiReviewAudit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AiAuditAttemptGroup } from "./AiAuditAttemptGroup";

export function AiAuditTimeline({ events }: { events: AiReviewAuditEvent[] }) {
  if (!events.length) return <div className="rounded-ds-sm border border-dashed border-midnight-20 p-8 text-center text-sm text-midnight-60">No AI audit steps have been recorded for this application yet.</div>;

  const eventsByAttempt = new Map<number, AiReviewAuditEvent[]>();
  for (const event of events) {
    const attemptEvents = eventsByAttempt.get(event.attempt) ?? [];
    attemptEvents.push(event);
    eventsByAttempt.set(event.attempt, attemptEvents);
  }

  const attempts = [...eventsByAttempt.entries()]
    .sort(([leftAttempt], [rightAttempt]) => rightAttempt - leftAttempt);

  return (
    <Tabs defaultValue={String(attempts[0][0])} className="gap-3" aria-label="AI verification attempts">
      <TabsList className="h-auto w-fit max-w-full justify-start gap-1 overflow-x-auto rounded-ds-sm border border-midnight-20/70 bg-white p-1">
        {attempts.map(([attempt, attemptEvents]) => (
          <TabsTrigger key={attempt} value={String(attempt)} className="h-8 flex-none px-3 text-xs text-midnight-70 data-[state=active]:bg-midnight data-[state=active]:text-white">
            Attempt {attempt}<span className="text-[10px] opacity-75">· {attemptEvents.length}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {attempts.map(([attempt, attemptEvents]) => (
        <TabsContent key={attempt} value={String(attempt)} className="mt-0">
          <AiAuditAttemptGroup attempt={attempt} events={attemptEvents} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
