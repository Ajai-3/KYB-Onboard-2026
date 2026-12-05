import { ROUTE_PATHS } from "@/app/router/routePaths";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { Check, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminApplication } from "../hooks/useAdminApplication";
import { useDecideApplication } from "../hooks/useDecideApplication";
import { useRetryVerification } from "../hooks/useRetryVerification";
import { STATUS_LABEL } from "@/features/business/types";
import { SubmittedBusinessDetails } from "../components/review/SubmittedBusinessDetails";
import { FieldComparisonPanel } from "../components/review/FieldComparisonPanel";
import { AiAdvisoryPanel } from "../components/review/AiAdvisoryPanel";
import { DecisionHistoryPanel } from "../components/review/DecisionHistoryPanel";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AdminApplicationReviewPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { data: application, isLoading, isError } = useAdminApplication(applicationId);
  const decision = useDecideApplication();
  const retry = useRetryVerification();
  const [decisionOutcome, setDecisionOutcome] = useState<"APPROVED" | "REJECTED" | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  if (isLoading) return <main className="w-full py-8 text-midnight-60">Loading application…</main>;
  if (isError || !application) return (
    <main className="w-full py-8">
      <Card className="border-midnight-20/70 bg-white text-midnight shadow-sm ring-0"><CardContent className="p-6">
        <p role="alert">Application could not be loaded.</p>
        <Button asChild className="mt-4 bg-midnight text-snow hover:bg-midnight-80"><Link to={ROUTE_PATHS.ADMIN_APPLICATIONS}>Back to queue</Link></Button>
      </CardContent></Card>
    </main>
  );

  const canDecide = application.status === "AI_REVIEWED";
  const aiRejectionText = application.review?.aiFindings ? [
    `AI advisory (${application.review.aiFindings.recommendation}): ${application.review.aiFindings.summary}`,
    ...application.review.aiFindings.inconsistencies.map((item) => `${item.field}: ${item.explanation}`),
    application.review.aiFindings.missingFields.length
      ? `Missing fields: ${application.review.aiFindings.missingFields.join(", ")}`
      : "",
    application.review.aiFindings.suspiciousSignals.length
      ? `Signals to review: ${application.review.aiFindings.suspiciousSignals.join("; ")}`
      : "",
  ].filter(Boolean).join("\n") : "";
  const openDecision = (outcome: "APPROVED" | "REJECTED") => {
    setRejectionReason("");
    setDecisionOutcome(outcome);
  };
  const submitDecision = () => {
    if (!decisionOutcome || (decisionOutcome === "REJECTED" && !rejectionReason.trim())) return;
    decision.mutate({ applicationId: application.id, outcome: decisionOutcome, reason: decisionOutcome === "REJECTED" ? rejectionReason.trim() : "" }, {
      onSuccess: () => setDecisionOutcome(null),
    });
  };
  const addAiAdvisory = () => {
    if (!aiRejectionText) return;
    setRejectionReason((current) => current.trim()
      ? `${current.trim()}\n\n${aiRejectionText}`
      : aiRejectionText);
  };
  return (
    <main className="w-full py-5 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-midnight-80">Application review</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-midnight">{application.businessName}</h1><p className="mt-1 text-sm text-midnight-80">{STATUS_LABEL[application.status]} · Registration {application.registrationNumber}</p></div>
        <div className="flex flex-wrap gap-2">
          {application.status === "PROCESSING_FAILED" && <Button onClick={() => retry.mutate(application.id)} disabled={retry.isPending} variant="outline" className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40"><RefreshCw /> Retry verification</Button>}
          {canDecide && <><Button onClick={() => openDecision("APPROVED")} disabled={decision.isPending} className="bg-midnight text-snow hover:bg-midnight-80"><Check /> Approve</Button><Button variant="destructive" onClick={() => openDecision("REJECTED")} disabled={decision.isPending}><X /> Reject</Button></>}
        </div>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2"><SubmittedBusinessDetails application={application} /><AiAdvisoryPanel application={application} /><FieldComparisonPanel application={application} /><DecisionHistoryPanel application={application} /></div>
      {canDecide && <p className="mt-4 text-sm text-midnight-60">Review the original document and findings before deciding. AI cannot confirm authenticity.</p>}
      {decision.isSuccess && <div className="mt-4"><Button variant="outline" onClick={() => navigate(ROUTE_PATHS.ADMIN_APPLICATIONS)} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40">Return to queue</Button></div>}
      <Dialog open={decisionOutcome !== null} onOpenChange={(open) => { if (!open && !decision.isPending) setDecisionOutcome(null); }}>
        <DialogContent className="border-midnight-20 bg-white text-midnight sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{decisionOutcome === "REJECTED" ? "Reject application?" : "Approve application?"}</DialogTitle>
            <DialogDescription>{decisionOutcome === "REJECTED" ? "Add a reason for the applicant. You can write it yourself or include the AI advisory as a starting point." : "Confirm that you have reviewed the submitted details and original document."}</DialogDescription>
          </DialogHeader>
          {decisionOutcome === "REJECTED" && <div className="space-y-2">
            <label htmlFor="rejection-reason" className="text-sm font-medium">Rejection reason <span className="text-red-700">(required)</span></label>
            <textarea id="rejection-reason" value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} maxLength={4000} rows={6} placeholder="Explain what needs correction or why this application is rejected…" className="w-full resize-y rounded-ds-sm border border-midnight-20 bg-snow px-3 py-2.5 text-sm text-midnight outline-none focus:border-midnight focus:ring-2 focus:ring-lime-accent/50" />
            <div className="flex items-center justify-between gap-3 text-xs text-midnight-60"><span>Saved with the decision for future reference.</span><span>{rejectionReason.length}/4000</span></div>
            <Button type="button" variant="outline" onClick={addAiAdvisory} disabled={!aiRejectionText} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40">Add AI advisory to reason</Button>
          </div>}
          <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
            <Button variant="outline" onClick={() => setDecisionOutcome(null)} disabled={decision.isPending} className="border-midnight-20 bg-white text-midnight">Cancel</Button>
            <Button onClick={submitDecision} disabled={decision.isPending || (decisionOutcome === "REJECTED" && !rejectionReason.trim())} variant={decisionOutcome === "REJECTED" ? "destructive" : "default"} className={decisionOutcome === "APPROVED" ? "bg-midnight text-snow hover:bg-midnight-80" : ""}>
              {decision.isPending ? "Saving…" : decisionOutcome === "REJECTED" ? "Confirm rejection" : "Confirm approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
