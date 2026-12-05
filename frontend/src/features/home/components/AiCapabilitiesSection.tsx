import { ArrowRight, ClipboardCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AI_CAPABILITIES } from "@/features/home/data/homeContent";

export const AiCapabilitiesSection = () => {
  return (
    <section
      id="ai-review"
      aria-labelledby="ai-review-heading"
      className="relative z-10 border-t border-midnight-20 bg-snow py-8 text-ink-dark sm:py-10"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-ds-xs font-semibold tracking-wider text-ink-dark-secondary uppercase">
              AI Review &amp; Resilience
            </p>
            <h2
              id="ai-review-heading"
              className="text-ds-xl leading-tight font-normal tracking-tight text-ink-dark sm:text-ds-2xl"
            >
              Structured advice, resilient fallbacks, and human control.
            </h2>
            <p className="text-ds-sm leading-relaxed text-ink-dark-secondary sm:text-ds-md">
              Every submitted registration document is verified against form
              inputs with deterministic fallback handling.
            </p>
          </div>

          <div
            id="portal-access"
            className="flex flex-wrap items-center gap-2.5"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  asChild
                  className="group h-10 rounded-ds-pill bg-midnight py-1 pr-1 pl-4 text-ds-sm font-medium text-snow hover:bg-midnight-95"
                >
                  <a href="#workflow">
                    <span>Submission guide</span>
                    <span className="inline-flex size-7 items-center justify-center rounded-ds-sm bg-lime-accent text-midnight transition-colors duration-instant group-hover:bg-lime-accent-hover">
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Review required business fields and PDF/image upload rules
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  asChild
                  className="h-10 rounded-ds-pill border-midnight-20 bg-surface-muted px-4 text-ds-sm font-medium text-ink-dark hover:bg-snow"
                >
                  <a href="#lifecycle">
                    <ClipboardCheck
                      className="size-4 text-ink-dark-secondary"
                      aria-hidden="true"
                    />
                    <span>Reviewer rules</span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Inspect status transitions and human decision controls
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {AI_CAPABILITIES.map((capability) => (
            <Card
              key={capability.id}
              className="gap-2 rounded-ds-md border border-midnight-20 bg-surface-muted py-4 text-ink-dark shadow-none ring-0 transition-colors duration-fast hover:border-midnight-60"
            >
              <CardHeader className="space-y-2 px-4">
                <span className="inline-flex w-fit rounded-ds-pill bg-midnight px-3 py-0.5 text-ds-xs font-medium text-lime-accent">
                  {capability.tag}
                </span>
                <CardTitle className="text-ds-lg font-medium text-ink-dark">
                  {capability.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4">
                <CardDescription className="text-ds-sm leading-relaxed text-ink-dark-secondary">
                  {capability.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
