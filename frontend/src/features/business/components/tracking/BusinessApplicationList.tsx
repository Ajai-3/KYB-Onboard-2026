import { ROUTE_PATHS } from "@/app/router/routePaths";
import { Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { STATUS_LABEL, type BusinessApplication } from "../../types";

const style = (status: BusinessApplication["status"]) => status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : status === "REJECTED" ? "bg-rose-50 text-rose-800" : "bg-amber-50 text-amber-900";
const dateLabel = (value: string) => new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
export function BusinessApplicationList({ applications, selectedId, onSelect, loading, error, onRetry }: { applications: BusinessApplication[]; selectedId?: string; onSelect: (id: string) => void; loading: boolean; error: boolean; onRetry: () => void }) {
  if (loading) return <CardContent className="p-4 text-sm text-midnight-60">Loading your applications…</CardContent>;
  if (error) return <CardContent className="p-4"><p className="text-sm text-rose-800">We couldn’t load your applications.</p><Button variant="outline" className="mt-3" onClick={onRetry}>Try again</Button></CardContent>;
  if (!applications.length) return <CardContent className="px-3 py-3 text-center"><span className="mx-auto grid size-8 place-items-center rounded-xl bg-snow text-midnight-60"><Building2 className="size-4"/></span><h3 className="mt-1.5 text-sm font-semibold">No applications here yet</h3><p className="mx-auto mt-1 max-w-xs text-xs leading-4 text-midnight-60">Your submitted business verifications will appear here.</p><Button asChild size="sm" className="mt-2 rounded-full bg-midnight text-snow hover:bg-midnight-80"><Link to={ROUTE_PATHS.BUSINESS_KYB}>Start a business verification</Link></Button></CardContent>;
  return <CardContent className="p-0"><ul className="divide-y divide-midnight-20">{applications.map((item) => <li key={item.id}><button type="button" aria-pressed={selectedId === item.id} onClick={() => onSelect(item.id)} className={`w-full px-5 py-4 text-left transition hover:bg-snow/80 ${selectedId === item.id ? "bg-snow" : "bg-white"}`}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-semibold">{item.businessName}</h3><p className="mt-1 truncate text-xs text-midnight-60">Registration {item.registrationNumber}</p><p className="mt-2 text-xs text-midnight-40">Submitted {item.submittedAt ? dateLabel(item.submittedAt) : "—"}</p></div><span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${style(item.status)}`}>{STATUS_LABEL[item.status]}</span></div></button></li>)}</ul></CardContent>;
}
