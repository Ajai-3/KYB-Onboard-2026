import { ROUTE_PATHS } from "@/app/router/routePaths";
import type { MouseEvent, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";

interface AuthLayoutProps {
  children: ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty("--hero-mx", `${x.toFixed(0)}px`);
    event.currentTarget.style.setProperty("--hero-my", `${y.toFixed(0)}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="auth-split-bg hero-interactive relative grid min-h-screen w-full overflow-hidden bg-snow lg:grid-cols-2"
    >
      {/* Continuous Desktop Dot-Grid & Ambient Glow Layer (fades seamlessly 42% -> 60%) */}
      <div
        aria-hidden="true"
        className="auth-dots-mask pointer-events-none absolute inset-0 hidden lg:block"
      >
        <div className="auth-ambient-glow absolute inset-0" />
        <div className="hero-dots-layer absolute inset-0" />
        <div className="hero-dots-glow absolute inset-0" />
      </div>

      {/* Left 50%: Brand Content (transparent on desktop so continuous gradient has zero seam) */}
      <aside className="relative z-10 flex flex-col justify-between overflow-hidden bg-midnight p-6 text-snow sm:p-8 lg:bg-transparent lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
        >
          <div className="bg-hero-grid absolute inset-0" />
          <div className="hero-dots-layer absolute inset-0" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex items-center gap-2.5 rounded-ds-xs text-snow transition-opacity duration-instant hover:opacity-85"
          >
            <BrandMark className="text-lime-accent" />
            <span className="text-ds-md font-semibold tracking-tight">
              KYB Onboard
            </span>
          </Link>

          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex items-center gap-1.5 rounded-ds-pill border border-midnight-80 bg-midnight-95/75 px-3.5 py-1.5 text-ds-xs font-medium text-midnight-20 transition-colors duration-instant hover:border-midnight-40 hover:text-snow"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back home
          </Link>
        </div>

        <div className="relative z-10 my-10 space-y-5 lg:my-0">
          <h1 className="max-w-xl text-ds-2xl leading-[1.02] font-normal tracking-tight text-snow sm:text-ds-3xl xl:text-ds-4xl">
            Verify every business{" "}
            <span className="text-lime-accent">faster</span> with human-led AI
            review.
          </h1>

          <p className="max-w-lg text-ds-md leading-relaxed text-midnight-20 sm:text-ds-lg">
            Submit registration documents once, get structured AI risk checks in
            seconds, and keep final approval decisions with your compliance
            team.
          </p>
        </div>

        <p className="relative z-10 text-ds-xs text-midnight-40">
          © 2026 KYB Onboard Portal — WCAG 2.2 AA Accessible
        </p>
      </aside>

      {/* Right 50%: Auth Panel */}
      <main className="relative z-10 flex items-center justify-center bg-snow p-5 text-ink-dark sm:p-8 lg:bg-transparent lg:p-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
};
