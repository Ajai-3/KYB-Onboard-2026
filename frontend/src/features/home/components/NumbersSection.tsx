import { KYB_METRICS } from "@/features/home/data/homeContent";

export const NumbersSection = () => {
  return (
    <section
      id="numbers"
      aria-labelledby="numbers-heading"
      className="relative z-10 border-t border-midnight-20 bg-surface-muted py-8 text-ink-dark sm:py-10"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <h2
          id="numbers-heading"
          className="text-ds-xl leading-tight font-normal tracking-tight text-ink-dark sm:text-ds-2xl"
        >
          KYB Onboard by the numbers
        </h2>

        <dl className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-6">
          {KYB_METRICS.map((metric) => (
            <div
              key={metric.value}
              className="relative border-t border-midnight-20 pt-4"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 h-1.5 w-10 bg-midnight-20"
                style={{ clipPath: "polygon(0 0, 100% 0, 86% 100%, 0 100%)" }}
              />
              <dd className="text-ds-3xl leading-none font-normal tracking-tight text-ink-dark sm:text-ds-4xl">
                {metric.value}
              </dd>
              <dt className="mt-2.5 text-ds-xs leading-relaxed text-ink-dark-secondary sm:text-ds-sm">
                {metric.caption}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
