import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import type { BusinessApplication } from "@/features/business/types";

const fieldLabels: Record<string, string> = {
  businessName: "Business name",
  registrationNumber: "Registration number",
  registrationExpiry: "Registration expiry",
  ownerName: "Owner or director",
  contactEmail: "Contact email",
};

export function FieldComparisonPanel({ application }: { application: BusinessApplication }) {
  return (
    <Card className="border-midnight-20/70 bg-white text-midnight shadow-sm ring-0">
      <CardHeader className="px-5 pb-0 sm:px-6"><CardTitle>Field comparison</CardTitle></CardHeader>
      <CardContent className="px-5 pt-4 sm:px-6">
        {application.review ? (
          <div>
            <p className="mb-4 text-sm text-midnight-60">Compare the submitted information with values read from the registration document.</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {([
                ["MATCH", "Match", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
                ["MISMATCH", "Different", "bg-red-50 text-red-800 ring-red-200"],
                ["MISSING", "Not found", "bg-amber-50 text-amber-900 ring-amber-200"],
              ] as const).map(([result, label, style]) => {
                const count = application.review!.comparisons.filter((item) => item.result === result).length;
                const Icon = result === "MATCH" ? CheckCircle2 : result === "MISMATCH" ? XCircle : AlertCircle;
                return <span key={result} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}><Icon className="size-3.5" aria-hidden="true" />{count} {label}</span>;
              })}
            </div>
            <div className="overflow-x-auto rounded-ds-sm border border-midnight-20/80">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-snow text-[11px] uppercase tracking-[0.12em] text-midnight-60">
                <tr><th className="w-[20%] px-4 py-3.5 font-semibold">Field</th><th className="w-[29%] px-4 py-3.5 font-semibold">Submitted value</th><th className="w-[31%] px-4 py-3.5 font-semibold">Document value</th><th className="px-4 py-3.5 font-semibold">Comparison</th></tr>
              </thead>
              <tbody className="divide-y divide-midnight-20/70 bg-white">
                {application.review.comparisons.map((item, index) => {
                  const status = item.result === "MATCH" ? "Match" : item.result === "MISSING" ? "Not found" : "Different";
                  const Icon = item.result === "MATCH" ? CheckCircle2 : item.result === "MISSING" ? AlertCircle : XCircle;
                  const badgeClass = item.result === "MATCH" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : item.result === "MISSING" ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-red-50 text-red-800 ring-red-200";
                  return <tr key={item.field} className={`align-top transition-colors hover:bg-snow/70 ${index % 2 ? "bg-snow/35" : ""}`}>
                    <th scope="row" className="px-4 py-4 font-semibold text-midnight">{fieldLabels[item.field] ?? item.field}</th>
                    <td className="break-words px-4 py-4 leading-5 text-midnight-80">{item.submittedValue || "—"}</td>
                    <td className="break-words px-4 py-4 leading-5 text-midnight-80">{item.extractedValue || <span className="inline-flex items-center gap-1.5 text-midnight-60"><AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />Not found in document</span>}</td>
                    <td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset ${badgeClass}`}><Icon className="size-3.5" aria-hidden="true" />{status}</span></td>
                  </tr>;
                })}
              </tbody>
            </table>
            </div>
          </div>
        ) : <p className="text-sm text-midnight-60">Verification results are not ready yet.</p>}
      </CardContent>
    </Card>
  );
}
