import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import type { BusinessApplication } from "@/features/business/types";

export function SubmittedBusinessDetails({ application }: { application: BusinessApplication }) {
  const rows = [
    ["Business name", application.businessName],
    ["Registration number", application.registrationNumber],
    ["Registration expiry", application.registrationExpiry],
    ["Owner", application.ownerName],
    ["Contact email", application.contactEmail],
    ["Submitted", application.submittedAt ? new Date(application.submittedAt).toLocaleString() : "—"],
  ] as const;

  return (
    <Card className="h-full border-midnight-20/70 bg-white text-midnight shadow-sm ring-0">
      <CardHeader className="px-5 pb-0 sm:px-6"><CardTitle>Submitted details</CardTitle></CardHeader>
      <CardContent className="space-y-0 px-5 pt-3 sm:px-6">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-5 gap-y-1 border-b border-midnight-20/60 py-3 text-sm last:border-b-0">
            <span className="text-midnight-60">{label}</span><span className="font-medium text-midnight">{value}</span>
          </div>
        ))}
        {application.document?.downloadUrl && <a className="mt-4 inline-flex items-center gap-2 border-t border-midnight-20/60 pt-4 text-sm font-medium text-midnight underline decoration-lime-accent decoration-2 underline-offset-4 hover:text-midnight-80" href={application.document.downloadUrl} target="_blank" rel="noreferrer">
          Open original {application.document.fileName} in new tab <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>}
      </CardContent>
    </Card>
  );
}
