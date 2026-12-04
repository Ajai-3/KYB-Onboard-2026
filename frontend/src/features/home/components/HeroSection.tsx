import { ArrowRight, CheckCircle2, FileCheck2, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SAMPLE_PREVIEW_CHECKS } from "@/features/home/data/homeContent";

const HeroAccentIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="mx-auto text-lime-accent"
  >
    <rect x="10" y="2" width="4" height="4" fill="currentColor" />
    <rect x="10" y="18" width="4" height="4" fill="currentColor" />
    <rect x="2" y="10" width="4" height="4" fill="currentColor" />
    <rect x="18" y="10" width="4" height="4" fill="currentColor" />
    <rect x="6" y="6" width="3" height="3" fill="currentColor" />
    <rect x="15" y="6" width="3" height="3" fill="currentColor" />
    <rect x="6" y="15" width="3" height="3" fill="currentColor" />
    <rect x="15" y="15" width="3" height="3" fill="currentColor" />
    <rect x="10" y="10" width="4" height="4" fill="currentColor" />
  </svg>
);

export const HeroSection = () => {
  return (
    <section
      id="top"
      className="bg-hero-grid border-b border-midnight-80/60 bg-midnight pt-6 pb-8 sm:pt-8 sm:pb-10"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <HeroAccentIcon />

          <h1 className="mt-3 text-ds-xl leading-[1.08] font-normal tracking-tight text-snow sm:text-ds-2xl md:text-ds-3xl">
            Decide who to onboard with confidence
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-ds-sm leading-relaxed text-midnight-20 sm:text-ds-md">
            Submit business details and registration documents in one flow. An AI
            agent runs preliminary verification, while human reviewers retain
            every final approval or rejection decision.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="group h-11 rounded-ds-pill bg-surface-muted py-1.5 pr-1.5 pl-5 text-ds-sm font-medium text-midnight hover:bg-snow"
            >
              <a href="#workflow">
                <span>Start onboarding</span>
                <span className="inline-flex size-8 items-center justify-center rounded-ds-sm bg-lime-accent text-midnight transition-colors duration-instant group-hover:bg-lime-accent-hover">
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </a>
            </Button>

            <Button
              variant="outline"
              asChild
              className="h-11 rounded-ds-pill border-midnight-80 bg-midnight-95/80 px-5 text-ds-sm font-medium text-snow hover:border-midnight-40 hover:bg-midnight-95 hover:text-snow"
            >
              <a href="#lifecycle">Inspect lifecycle</a>
            </Button>
          </div>
        </div>

        {/* Full-width Elevated Midnight Dashboard Preview using shadcn Card & Table */}
        <Card className="mt-6 w-full gap-0 rounded-ds-lg border border-midnight-80/80 bg-midnight-95/90 p-3 text-snow shadow-2xl ring-0 sm:p-4">
          <div className="flex gap-3">
            <div
              aria-hidden="true"
              className="hidden w-11 shrink-0 flex-col items-center gap-2 rounded-ds-sm border border-midnight-80/70 bg-midnight/70 py-3 sm:flex"
            >
              <span className="inline-flex size-7 items-center justify-center rounded-md bg-lime-accent/15 text-lime-accent">
                <FileCheck2 className="size-4" />
              </span>
              <span className="inline-flex size-7 items-center justify-center rounded-md text-midnight-40">
                <CheckCircle2 className="size-4" />
              </span>
              <span className="inline-flex size-7 items-center justify-center rounded-md text-midnight-40">
                <ShieldAlert className="size-4" />
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-ds-sm border border-midnight-80/70 bg-midnight/60 px-4 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-ds-md font-medium text-snow sm:text-ds-lg">
                    Northstar Logistics LLC
                  </span>
                  <span className="rounded-ds-pill bg-lime-accent px-2.5 py-0.5 text-ds-xs font-semibold text-midnight">
                    AI Reviewed
                  </span>
                </div>
                <span className="text-ds-xs text-midnight-40">
                  Human review pending
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-12">
                <div className="space-y-2 md:col-span-5">
                  {SAMPLE_PREVIEW_CHECKS.map((item) => (
                    <Card
                      key={item.field}
                      size="sm"
                      className="flex-row items-center justify-between gap-2 rounded-ds-xs border border-midnight-80/70 bg-midnight/70 px-3 py-2 text-snow ring-0"
                    >
                      <div className="min-w-0">
                        <p className="text-ds-xs text-midnight-40">
                          {item.field}
                        </p>
                        <p className="truncate text-ds-xs font-medium text-snow sm:text-ds-sm">
                          {item.submittedValue}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-ds-xs font-medium text-lime-accent">
                        <span
                          className="size-1.5 rounded-full bg-lime-accent"
                          aria-hidden="true"
                        />
                        {item.status}
                      </span>
                    </Card>
                  ))}
                </div>

                <Card className="justify-between gap-3 rounded-ds-xs border border-midnight-80/70 bg-midnight/70 p-3 text-snow ring-0 md:col-span-7">
                  <CardHeader className="p-0">
                    <CardTitle className="text-ds-xs font-medium tracking-wider text-midnight-40 uppercase">
                      Reviewer Queue Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-midnight-80/60 hover:bg-transparent">
                          <TableHead className="h-7 px-2 text-ds-xs text-midnight-60 uppercase">
                            Status
                          </TableHead>
                          <TableHead className="h-7 px-2 text-ds-xs text-midnight-60 uppercase">
                            Business
                          </TableHead>
                          <TableHead className="h-7 px-2 text-ds-xs text-midnight-60 uppercase">
                            AI Insights
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="border-midnight-80/50 hover:bg-transparent">
                          <TableCell className="px-2 py-2">
                            <span className="inline-block rounded-ds-xs bg-lime-accent px-2 py-0.5 text-ds-xs font-semibold text-midnight">
                              Approved
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-2 text-ds-xs text-snow sm:text-ds-sm">
                            Northstar LLC
                          </TableCell>
                          <TableCell className="px-2 py-2">
                            <div className="space-y-1">
                              <span className="block text-[11px] text-midnight-40">
                                04 checks passed
                              </span>
                              <div className="h-2 w-full rounded-ds-pill bg-midnight-80">
                                <div className="h-2 w-4/5 rounded-ds-pill bg-lime-accent" />
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                        <TableRow className="border-0 hover:bg-transparent">
                          <TableCell className="px-2 py-2">
                            <span className="inline-block rounded-ds-xs bg-midnight-80 px-2 py-0.5 text-ds-xs font-medium text-midnight-20">
                              AI Reviewed
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-2 text-ds-xs text-midnight-20 sm:text-ds-sm">
                            Vantage Inc.
                          </TableCell>
                          <TableCell className="px-2 py-2">
                            <div className="space-y-1">
                              <span className="block text-[11px] text-midnight-40">
                                Expiry date flagged
                              </span>
                              <div className="h-2 w-full rounded-ds-pill bg-midnight-80">
                                <div className="h-2 w-3/5 rounded-ds-pill bg-lime-accent/70" />
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                  <p className="border-t border-midnight-80/60 pt-2 text-ds-xs text-midnight-40">
                    Advisory only — human reviewer verifies the attached PDF or
                    image before final approval.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};
