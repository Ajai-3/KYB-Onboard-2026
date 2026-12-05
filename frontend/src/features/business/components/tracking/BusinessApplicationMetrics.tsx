import { CheckCircle2, Clock3, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function BusinessApplicationMetrics({ counts, loading }: { counts: { all: number; review: number; verified: number }; loading: boolean }) {
  const metrics = [{ label: "Submitted applications", count: counts.all, icon: FileText }, { label: "Under review", count: counts.review, icon: Clock3 }, { label: "Verified", count: counts.verified, icon: CheckCircle2 }];
  return <section aria-label="Application summary" className="mt-3 grid gap-2 sm:grid-cols-3">{metrics.map((metric) => <Card key={metric.label} className="border border-midnight-20 bg-white text-midnight shadow-sm ring-0 gap-0 py-0"><CardContent className="flex items-center gap-2.5 p-2"><span className="grid size-8 place-items-center rounded-lg bg-snow text-midnight-60"><metric.icon className="size-4"/></span><div><p className="text-lg font-semibold leading-5 tabular-nums">{loading ? "—" : metric.count}</p><p className="text-xs leading-4 text-midnight-60">{metric.label}</p></div></CardContent></Card>)}</section>;
}
