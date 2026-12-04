import { Separator } from "@/components/ui/separator";
import { FOOTER_COLUMNS } from "@/features/home/data/homeContent";

const FooterBrandMark = () => (
  <svg
    width="22"
    height="15"
    viewBox="0 0 20 14"
    fill="none"
    aria-hidden="true"
    className="shrink-0 text-lime-accent"
  >
    <path
      d="M1 2L5 12H8L4 2H1ZM7.5 2L11.5 12H14.5L10.5 2H7.5ZM14 2L17 9.5L19 7L17 2H14Z"
      fill="currentColor"
    />
  </svg>
);

export const HomeFooter = () => {
  return (
    <footer className="bg-footer-glass relative z-10 flex min-h-[520px] flex-col justify-between overflow-hidden border-t border-midnight-80/70 pt-16 text-snow sm:min-h-[620px] sm:pt-24">
      <div className="relative w-full px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-1">
            <a
              href="#top"
              aria-label="KYB Onboard home"
              className="inline-flex items-center gap-2 rounded-ds-xs"
            >
              <FooterBrandMark />
              <span className="text-ds-sm font-semibold text-snow">
                KYB Onboard
              </span>
            </a>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading} className="space-y-2.5">
              <p className="text-ds-xs font-semibold text-snow">
                {column.heading}
              </p>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="rounded-ds-xs text-ds-xs text-midnight-20 transition-colors duration-instant hover:text-snow"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-20 w-full sm:mt-28">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 z-10 h-1.5 w-12 bg-midnight-80"
              style={{ clipPath: "polygon(0 0, 100% 0, 86% 100%, 0 100%)" }}
            />
            <Separator className="bg-midnight-80/80" />
            <div className="flex flex-col justify-between gap-3 pt-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-5 text-ds-xs text-midnight-40">
                <span>Business Submission</span>
                <span>AI Review</span>
                <span>Reviewer Queue</span>
              </div>
              <p className="text-ds-xs text-midnight-40">
                © 2026 KYB Onboard Portal — Human-in-the-loop verification.
              </p>
            </div>
          </div>
        </div>

        {/* Full-width cropped gradient wordmark */}
        <div
          aria-hidden="true"
          className="mt-8 w-full overflow-hidden px-4 select-none sm:mt-10 sm:px-6 lg:px-8"
        >
          <p className="text-wordmark-gradient -mb-3 text-center text-[clamp(3.2rem,14.5vw,13.5rem)] leading-[0.84] font-semibold tracking-tight whitespace-nowrap sm:-mb-6">
            KYB Onboard
          </p>
        </div>
      </div>
    </footer>
  );
};
