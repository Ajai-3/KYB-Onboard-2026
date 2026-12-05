import { Check } from "lucide-react";

const STEP_LABELS = ["Business details", "Registration file", "Review & submit"] as const;

export function ApplicationStepIndicator({ step, onStepChange }: { step: number; onStepChange: (step: number) => void }) {
  return <nav aria-label="Application steps" className="mb-1.5 grid grid-cols-3 overflow-hidden rounded-xl border border-midnight-20 bg-white">
    {STEP_LABELS.map((label, index) => {
      const stepNumber = index + 1;
      const complete = stepNumber < step;
      const active = stepNumber === step;
      return <button key={label} type="button" onClick={() => stepNumber < step && onStepChange(stepNumber)} disabled={stepNumber > step} aria-current={active ? "step" : undefined} className={`flex min-h-9 items-center justify-center gap-1.5 border-r border-midnight-20 px-1.5 text-[0.7rem] transition last:border-r-0 sm:text-xs ${active ? "bg-midnight text-white" : complete ? "bg-lime-accent/15 text-midnight" : "text-midnight-40"}`}>
        <span className={`grid size-6 place-items-center rounded-full text-xs font-semibold ${active || complete ? "bg-lime-accent text-midnight" : "bg-snow text-midnight-40"}`}>{complete ? <Check className="size-3.5"/> : stepNumber}</span><span className="font-medium">{label}</span>
      </button>;
    })}
  </nav>;
}
