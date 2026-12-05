import { cn } from "cn";

import { BrandMark } from "@/components/BrandMark";

export interface AppLoaderProps {
  /** Brand or workspace title shown below the logo. */
  title?: string;
  /** Accessible status text announced to screen readers. */
  statusText?: string;
  /** Render as a fixed viewport overlay instead of a flow-level full page. */
  overlay?: boolean;
  className?: string;
}

export const AppLoader = ({
  title = "KYB Onboard",
  statusText = "Loading KYB Onboard",
  overlay = false,
  className,
}: AppLoaderProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex w-full items-center justify-center bg-surface-muted px-6 text-ink-dark",
        overlay ? "fixed inset-0 z-50" : "min-h-screen",
        className,
      )}
    >
      <span className="sr-only">{statusText}</span>

      <div className="flex flex-col items-center text-center">
        <BrandMark className="h-8 w-auto text-midnight" />

        <p className="mt-3 text-ds-lg font-semibold tracking-tight text-ink-dark">
          {title}
        </p>

        <div
          aria-hidden="true"
          className="mt-4 h-[3px] w-40 overflow-hidden rounded-ds-pill bg-midnight-20/70"
        >
          <div className="app-loader-bar h-full w-2/5 rounded-ds-pill bg-midnight" />
        </div>
      </div>
    </div>
  );
};

export default AppLoader;
