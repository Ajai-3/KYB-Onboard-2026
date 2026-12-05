import { ROUTE_PATHS } from "@/app/router/routePaths";
import { ArrowRight, Building2, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ApplicationStatus, BusinessApplication } from "@/features/business/types";

const statusLabels: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  PROCESSING: "Processing",
  AI_REVIEWED: "AI reviewed",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PROCESSING_FAILED: "Processing failed",
};

const statusStyles: Record<ApplicationStatus, string> = {
  DRAFT: "bg-midnight-20/60 text-midnight-80",
  SUBMITTED: "bg-sky-100 text-sky-800",
  PROCESSING: "bg-amber-100 text-amber-800",
  AI_REVIEWED: "bg-violet-100 text-violet-800",
  APPROVED: "bg-lime-accent/35 text-midnight",
  REJECTED: "bg-red-100 text-red-800",
  PROCESSING_FAILED: "bg-orange-100 text-orange-800",
};

function StatusBadge({ status, message }: { status: ApplicationStatus; message?: string | null }) {
  const label = status === "PROCESSING_FAILED" && message === "AI_ANALYSIS_UNAVAILABLE"
    ? "AI unavailable"
    : statusLabels[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>
      {label}
    </span>
  );
}

export function ApplicationQueueList({
  items,
  page,
  loading,
  error,
}: {
  items: BusinessApplication[];
  page: number;
  loading: boolean;
  error: boolean;
}) {
  if (loading || error || items.length === 0) {
    return (
      <CardContent className="px-6 py-12 text-center">
        {loading ? (
          <p className="text-sm text-midnight-60">Loading review queue…</p>
        ) : error ? (
          <div role="alert">
            <p className="font-medium text-midnight">Review queue could not be loaded.</p>
            <p className="mt-1 text-sm text-midnight-60">Try refreshing the queue.</p>
          </div>
        ) : (
          <div>
            <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-midnight-20/50 text-midnight-80">
              <ClipboardList className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-3 font-medium text-midnight">No applications found</p>
            <p className="mt-1 text-sm text-midnight-60">Change the filters or search term to see more applications.</p>
          </div>
        )}
      </CardContent>
    );
  }

  return (
    <CardContent className="p-0">
      <div className="overflow-x-auto rounded-b-xl">
        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow className="border-midnight-20/70 bg-midnight-20/30 hover:bg-midnight-20/30">
              <TableHead className="w-14 pl-3 text-xs font-semibold uppercase tracking-wide text-midnight-60 sm:pl-4">No.</TableHead>
              <TableHead className="h-11 pl-3 text-xs font-semibold uppercase tracking-wide text-midnight-60 sm:pl-4">Business</TableHead>
              <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-midnight-60">Registration no.</TableHead>
              <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-midnight-60">Owner</TableHead>
              <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-midnight-60">Documents</TableHead>
              <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-midnight-60">Submitted</TableHead>
              <TableHead className="h-12 text-xs font-semibold uppercase tracking-wide text-midnight-60">Status</TableHead>
              <TableHead className="h-11 pr-3 text-right text-xs font-semibold uppercase tracking-wide text-midnight-60 sm:pr-4">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((application, index) => (
              <TableRow key={application.id} className="border-midnight-20/60 transition-colors hover:bg-midnight-20/20">
                <TableCell className="w-14 pl-3 text-sm font-medium text-midnight-60 sm:pl-4">{(page - 1) * 5 + index + 1}</TableCell>
                <TableCell className="max-w-72 py-3 pl-3 sm:pl-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-ds-sm bg-midnight-20/50 text-midnight-80"><Building2 className="size-4" aria-hidden="true" /></span>
                    <span className="min-w-0"><span className="block truncate font-semibold text-midnight">{application.businessName}</span><span className="mt-1 block truncate text-xs text-midnight-60">{application.contactEmail}</span></span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs text-midnight-80">{application.registrationNumber}</TableCell>
                <TableCell className="text-midnight-80">{application.ownerName}</TableCell>
                <TableCell className="text-sm text-midnight-60">{application.documentCount} {application.documentCount === 1 ? "document" : "documents"}</TableCell>
                <TableCell className="whitespace-nowrap text-sm text-midnight-60">{application.submittedAt ? new Date(application.submittedAt).toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true }) : "—"}</TableCell>
                <TableCell><StatusBadge status={application.status} message={application.processing?.message} /></TableCell>
                <TableCell className="pr-3 text-right sm:pr-4">
                  <Button asChild size="sm" className="h-8 gap-1.5 bg-midnight px-3 text-snow hover:bg-midnight-80">
                    <Link to={ROUTE_PATHS.adminApplication(application.id)}>
                      Review <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </CardContent>
  );
}
