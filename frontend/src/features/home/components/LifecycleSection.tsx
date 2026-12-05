import { ArrowRight, CheckCircle2, FileText, Lock, ShieldCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LIFECYCLE_STAGES,
  type LifecycleStage,
} from "@/features/home/data/homeContent";

const StageVisualPanel = ({ stageId }: { stageId: LifecycleStage["id"] }) => {
  if (stageId === "draft") {
    return (
      <Card className="w-full max-w-lg gap-3 rounded-ds-md border border-midnight-80/70 bg-midnight/80 p-4 text-snow ring-0 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <span className="text-ds-xs font-medium tracking-wider text-midnight-40 uppercase">
            Business Submission
          </span>
          <span className="rounded-ds-pill bg-midnight-80 px-2.5 py-0.5 text-ds-xs font-medium text-snow">
            Draft
          </span>
        </div>
        <Separator className="bg-midnight-80/60" />
        <CardContent className="space-y-2 p-0">
          <div className="rounded-ds-xs border border-midnight-80/70 bg-midnight-95/80 px-3 py-2">
            <span className="block text-[11px] text-midnight-40">
              Business Name
            </span>
            <span className="text-ds-sm font-medium text-snow">
              Northstar Logistics LLC
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-ds-xs border border-midnight-80/70 bg-midnight-95/80 px-3 py-2">
              <span className="block text-[11px] text-midnight-40">
                Reg. Number
              </span>
              <span className="text-ds-xs font-medium text-snow">
                REG-2026-88412
              </span>
            </div>
            <div className="rounded-ds-xs border border-midnight-80/70 bg-midnight-95/80 px-3 py-2">
              <span className="block text-[11px] text-midnight-40">
                Expiry Date
              </span>
              <span className="text-ds-xs font-medium text-snow">
                2027-08-31
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-ds-xs border border-midnight-80/70 bg-midnight-95/80 px-3 py-2">
            <span className="inline-flex items-center gap-2 truncate text-ds-xs text-midnight-20">
              <FileText
                className="size-3.5 shrink-0 text-lime-accent"
                aria-hidden="true"
              />
              registration_certificate.pdf
            </span>
            <span className="rounded-ds-xs bg-lime-accent px-2 py-0.5 text-[11px] font-semibold text-midnight">
              Ready
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (stageId === "submitted") {
    return (
      <div className="w-full max-w-lg space-y-4">
        <div className="mx-auto flex w-fit items-center rounded-ds-sm border border-midnight-80/80 bg-midnight/80 p-1 backdrop-blur-md">
          <span className="rounded-ds-xs bg-surface-muted px-3 py-1.5 text-ds-xs font-medium text-midnight">
            Submitted Data
          </span>
          <span className="rounded-ds-xs bg-lime-accent px-3 py-1.5 text-ds-xs font-semibold text-midnight">
            AI-Driven Analysis
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {["DRAFT", "SUBMITTED", "AI REVIEW", "DECISION"].map((step, i) => (
            <div
              key={step}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span
                className={`w-full rounded-ds-xs border px-1.5 py-1 text-[10px] font-semibold tracking-wider ${
                  i === 1
                    ? "border-lime-accent bg-lime-accent text-midnight"
                    : "border-midnight-80 bg-midnight-95/80 text-midnight-20"
                }`}
              >
                {step}
              </span>
              <span className="flex h-11 w-full items-center justify-center rounded-ds-xs border border-midnight-80/70 bg-surface-muted/95 text-midnight">
                {i <= 1 ? (
                  <Lock className="size-4" aria-hidden="true" />
                ) : (
                  <ArrowRight
                    className="size-4 text-midnight-80"
                    aria-hidden="true"
                  />
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stageId === "ai_reviewed") {
    return (
      <div className="flex w-full max-w-lg flex-col items-center gap-3 sm:flex-row">
        <Card
          size="sm"
          className="shrink-0 flex-row items-center gap-2 rounded-ds-sm bg-surface-muted px-3 py-2 text-midnight shadow-sm ring-0"
        >
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-ds-xs bg-lime-accent">
            <ShieldCheck className="size-3.5 text-midnight" aria-hidden="true" />
          </span>
          <span className="text-ds-xs font-semibold whitespace-nowrap">
            Northstar LLC
          </span>
        </Card>

        <div aria-hidden="true" className="hidden w-8 shrink-0 sm:block">
          <Separator className="bg-midnight-40/60" />
        </div>

        <Card className="w-full min-w-0 flex-1 gap-2 rounded-ds-sm border border-midnight-80/70 bg-surface-muted p-4 text-midnight shadow-lg ring-0">
          <p className="text-ds-xs font-medium text-midnight-80">
            AI Preliminary Review
          </p>
          <Separator className="bg-midnight-20" />
          <CardContent className="space-y-2 p-0">
            {[
              { label: "Document Match", status: "Match", ok: true },
              { label: "Expiry Verification", status: "Valid", ok: true },
              { label: "Owner Consistency", status: "Flagged", ok: false },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between text-ds-xs"
              >
                <span className="font-medium text-midnight">{row.label}</span>
                <span className="inline-flex items-center gap-1.5 text-midnight-80">
                  <span
                    className={`size-2 rounded-full ${
                      row.ok ? "bg-lime-accent" : "bg-midnight-60"
                    }`}
                    aria-hidden="true"
                  />
                  {row.status}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-lg gap-0 rounded-ds-md border border-midnight-80/70 bg-midnight/80 p-3 text-snow ring-0 backdrop-blur-md">
      <Table>
        <TableHeader>
          <TableRow className="border-midnight-80/60 hover:bg-transparent">
            <TableHead className="h-7 px-2 text-[10px] font-semibold tracking-wider text-midnight-40 uppercase">
              Status
            </TableHead>
            <TableHead className="h-7 px-2 text-[10px] font-semibold tracking-wider text-midnight-40 uppercase">
              Business Name
            </TableHead>
            <TableHead className="h-7 px-2 text-[10px] font-semibold tracking-wider text-midnight-40 uppercase">
              AI Insights
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[
            {
              status: "Approved",
              name: "Fieldstone Supply",
              insights: "4 CHECKS",
              pct: "w-full",
              approved: true,
            },
            {
              status: "Approved",
              name: "Northstar LLC",
              insights: "4 CHECKS",
              pct: "w-11/12",
              approved: true,
            },
            {
              status: "AI Reviewed",
              name: "Vantage Systems",
              insights: "1 RISK FLAG",
              pct: "w-3/5",
              approved: false,
            },
          ].map((item) => (
            <TableRow
              key={item.name}
              className="border-midnight-80/50 hover:bg-transparent"
            >
              <TableCell className="px-2 py-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-ds-xs px-2 py-0.5 text-[11px] font-semibold ${
                    item.approved
                      ? "bg-lime-accent text-midnight"
                      : "bg-midnight-80 text-midnight-20"
                  }`}
                >
                  {item.approved && (
                    <CheckCircle2 className="size-3" aria-hidden="true" />
                  )}
                  {item.status}
                </span>
              </TableCell>
              <TableCell className="px-2 py-2 text-ds-xs text-snow">
                {item.name}
              </TableCell>
              <TableCell className="px-2 py-2">
                <div className="space-y-1">
                  <span className="block text-[10px] text-midnight-40">
                    {item.insights}
                  </span>
                  <div className="h-2 w-full rounded-ds-pill bg-midnight-80">
                    <div
                      className={`h-2 rounded-ds-pill ${item.pct} ${
                        item.approved ? "bg-lime-accent" : "bg-midnight-40"
                      }`}
                    />
                  </div>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
};

export const LifecycleSection = () => {
  return (
    <section
      id="lifecycle"
      aria-labelledby="lifecycle-heading"
      className="bg-snow py-6 text-ink-dark sm:py-8"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div className="space-y-1">
            <p className="text-ds-xs font-semibold tracking-wider text-ink-dark-secondary uppercase">
              Application Lifecycle
            </p>
            <h2
              id="lifecycle-heading"
              className="text-ds-xl leading-tight font-normal tracking-tight text-ink-dark sm:text-ds-2xl"
            >
              Every stage guarded from Draft to Decision.
            </h2>
          </div>
          <p className="max-w-md text-ds-sm text-ink-dark-secondary">
            Scroll through each stage—status rules prevent invalid jumps and
            keep final authority with human reviewers.
          </p>
        </div>

        {/* Sticky-overlapping stage stack on desktop (z-1..z-4 stays strictly below z-50 navbar) */}
        <div className="space-y-4 lg:space-y-6">
          {LIFECYCLE_STAGES.map((stage, index) => (
            <article
              key={stage.id}
              style={{ zIndex: index + 1 }}
              className="grid gap-4 bg-snow pt-3 pb-4 lg:sticky lg:top-14 lg:min-h-[340px] lg:grid-cols-12 lg:items-stretch lg:gap-6 lg:py-4"
            >
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <div className="relative border-t border-midnight-20 pt-3">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 h-1.5 w-10 bg-midnight-20"
                      style={{
                        clipPath: "polygon(0 0, 100% 0, 86% 100%, 0 100%)",
                      }}
                    />
                    <span className="text-ds-xs font-medium text-ink-dark-secondary">
                      {stage.number}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-ds-xl leading-tight font-normal tracking-tight text-ink-dark">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-ds-sm leading-relaxed text-ink-dark-secondary sm:text-ds-md">
                    {stage.summary}
                  </p>
                </div>

                <Card
                  size="sm"
                  className="mt-3 gap-1.5 rounded-ds-sm border border-midnight-20 bg-surface-muted p-3 text-ink-dark shadow-none ring-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-ds-xs font-semibold text-ink-dark-secondary uppercase">
                      Transition
                    </span>
                    <span className="rounded-ds-pill bg-midnight px-3 py-0.5 text-ds-xs font-medium text-snow">
                      {stage.allowedNext}
                    </span>
                  </div>
                  <p className="text-ds-xs text-ink-dark-secondary">
                    {stage.guardRule}
                  </p>
                </Card>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-lifecycle-card flex h-full min-h-[250px] items-center justify-center rounded-ds-lg border border-midnight-80/60 p-4 shadow-xl sm:min-h-[300px] sm:p-6">
                  <StageVisualPanel stageId={stage.id} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
