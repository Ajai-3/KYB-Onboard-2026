import { FileText, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STATUS_LABEL, type ApplicationStatus, type BusinessApplication } from "../../types";

const statusStyle = (status: BusinessApplication["status"]) => status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : status === "REJECTED" ? "bg-rose-50 text-rose-800" : "bg-amber-50 text-amber-900";
const historyLabels: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  PROCESSING: "In progress",
  AI_REVIEWED: "AI review completed",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PROCESSING_FAILED: "Processing failed",
};
const formatHistoryDate = (value: string) => new Date(value).toLocaleString("en-US", {
  year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
});

export function BusinessApplicationDetails({ application, loading }: { application?: BusinessApplication; loading: boolean }) {
  const history = (application?.history ?? []).reduce<BusinessApplication["history"]>((items, event) => {
    if (items.at(-1)?.status === event.status) items[items.length - 1] = event;
    else items.push(event);
    return items;
  }, []);

  return <Card className="gap-0 border border-midnight-20 bg-white py-0 text-midnight shadow-sm ring-0 lg:sticky lg:top-16"><CardHeader className="border-b border-midnight-20 px-5 py-4"><p className="text-[0.65rem] font-semibold uppercase tracking-widest text-midnight-60">VERIFICATION DETAILS</p><CardTitle className="mt-1 text-lg">{application?.businessName ?? "Select a verification"}</CardTitle>{application && <span className={`mt-2 inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(application.status)}`}>{STATUS_LABEL[application.status]}</span>}</CardHeader><CardContent className="space-y-5 px-5 py-5">{!application ? <p className="text-sm leading-5 text-midnight-60">Choose a submitted business verification to see its details and progress.</p> : loading ? <p className="text-sm text-midnight-60">Loading details…</p> : <>
    <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2">{([ ["Registration number", application.registrationNumber], ["Expiry date", application.registrationExpiry], ["Owner", application.ownerName], ["Contact email", application.contactEmail] ] as const).map(([label,value]) => <div key={label}><dt className="text-xs text-midnight-60">{label}</dt><dd className="mt-1.5 break-words text-sm font-medium">{value}</dd></div>)}</dl>
    {application.processing?.status === "FAILED" && <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><ShieldAlert className="mt-0.5 size-4 shrink-0"/><p>Verification is taking longer than expected. Your application remains under review.</p></div>}
    {application.document && <div className="rounded-2xl border border-midnight-20 bg-snow/60 p-4"><div className="flex min-w-0 items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-midnight-60"><FileText className="size-4"/></span><span className="truncate text-sm font-medium">{application.document.fileName}</span></div>{application.document.downloadUrl && <a className="shrink-0 text-sm font-semibold text-midnight-80 underline underline-offset-4" href={application.document.downloadUrl} target="_blank" rel="noreferrer">Open file</a>}</div></div>}
    {application.decision?.outcome === "REJECTED" && application.decision.reason && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4"><h3 className="text-sm font-semibold text-rose-900">Rejection reason</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-5 text-rose-900">{application.decision.reason}</p></div>}
    <div><h3 className="text-sm font-semibold">Status history</h3><ol className="mt-4 space-y-0">{history.map((event,index) => <li key={`${event.status}-${event.createdAt}`} className="relative flex gap-3 pb-4 last:pb-0"><span className="relative flex w-5 justify-center"><span className={`z-10 mt-0.5 size-2.5 rounded-full ring-4 ring-white ${index === history.length - 1 ? "bg-lime-accent" : "bg-midnight-40"}`}/>{index < history.length - 1 && <span className="absolute top-3 h-full w-px bg-midnight-20"/>}</span><div><p className="text-sm font-medium">{historyLabels[event.status]}</p><p className="mt-0.5 text-xs text-midnight-60">{formatHistoryDate(event.createdAt)}</p></div></li>)}</ol></div>
  </>}</CardContent></Card>;
}
