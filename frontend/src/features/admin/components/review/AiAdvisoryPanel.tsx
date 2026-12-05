import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BusinessApplication } from "@/features/business/types";

export function AiAdvisoryPanel({ application }: { application: BusinessApplication }) {
  const review = application.review;
  const findings = review?.aiFindings;
  const resultStyle = findings?.mode === "UNAVAILABLE"
    ? { card: "border-amber-400", header: "bg-amber-50" }
    : findings?.recommendation === "NEEDS_ATTENTION"
      ? { card: "border-red-500", header: "bg-red-50" }
      : findings?.recommendation === "CLEAR"
        ? { card: "border-emerald-500", header: "bg-emerald-50" }
        : { card: "border-midnight-20/70", header: "bg-snow" };
  return (
    <Card className={`h-full border-2 ${resultStyle.card} bg-white text-midnight shadow-md ring-0`}>
      <CardHeader className={`rounded-t-xl px-5 pb-2 sm:px-6 ${resultStyle.header}`}><CardTitle>AI advisory review</CardTitle></CardHeader>
      <CardContent className="px-5 pt-4 sm:px-6">
        {findings ? <>
          <p className="font-medium">{findings.summary}</p>
          <p className="mt-2 text-sm text-midnight-60">Document type: {findings.documentType} · Recommendation: {findings.recommendation} · Mode: {findings.mode}</p>
          {findings.inconsistencies.length > 0 && <div className="mt-4"><h3 className="font-medium">Inconsistencies</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-midnight-80">{findings.inconsistencies.map((item, index) => <li key={`${item.field}-${index}`}><strong>{item.field}:</strong> {item.explanation}</li>)}</ul></div>}
          {findings.missingFields.length > 0 && <p className="mt-3 text-sm text-amber-700">Missing fields: {findings.missingFields.join(", ")}</p>}
          {findings.suspiciousSignals.length > 0 && <ul className="mt-3 list-disc pl-5 text-sm text-amber-700">{findings.suspiciousSignals.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>}
          <p className="mt-4 rounded-ds-sm bg-midnight-20/35 p-3 text-xs text-midnight-80">{findings.authenticityDisclaimer} A human reviewer makes the final decision.</p>
          {review?.extractedText && <details className="mt-4"><summary className="cursor-pointer text-sm font-medium text-midnight underline decoration-lime-accent decoration-2 underline-offset-4">View extracted document text</summary><pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-ds-sm bg-snow p-3 text-xs text-midnight-80">{review.extractedText}</pre></details>}
        </> : <p className="text-sm text-midnight-60">AI and OCR results are pending. Findings are advisory and will not decide the application.</p>}
      </CardContent>
    </Card>
  );
}
