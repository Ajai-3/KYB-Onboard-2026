import { Check } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WORKFLOW_STEPS } from "@/features/home/data/homeContent";

export const WorkflowSection = () => {
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="bg-snow py-6 text-ink-dark sm:py-8"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-ds-xs font-semibold tracking-wider text-ink-dark-secondary uppercase">
            Onboarding Flow
          </p>
          <h2
            id="workflow-heading"
            className="text-ds-xl leading-tight font-normal tracking-tight text-ink-dark sm:text-ds-2xl"
          >
            Three clear stages from submission to human decision.
          </h2>
          <p className="text-ds-sm leading-relaxed text-ink-dark-secondary sm:text-ds-md">
            Applicants submit verifiable entity records and reviewers receive
            structured AI risk insights at a glance.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <Card
              key={item.step}
              className="flex h-full flex-col gap-ds-3 rounded-ds-md border border-midnight-20 bg-surface-muted py-ds-4 text-ink-dark shadow-none ring-0 transition-colors duration-fast hover:border-midnight-60"
            >
              <CardHeader className="space-y-ds-2 px-ds-4">
                <span className="inline-flex w-fit rounded-ds-pill bg-midnight px-ds-3 py-0.5 text-ds-xs font-medium text-snow">
                  Step {item.step}
                </span>
                <CardTitle className="text-ds-lg font-medium text-ink-dark">
                  {item.title}
                </CardTitle>
                <CardDescription className="text-ds-sm leading-relaxed text-ink-dark-secondary">
                  {item.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="mt-auto px-ds-4 pt-0">
                <ul className="space-y-ds-1.5 border-t border-midnight-20 pt-ds-3">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-ds-2 text-ds-sm text-ink-dark"
                    >
                      <Check
                        className="mt-1 size-4 shrink-0 text-ink-dark-secondary"
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
