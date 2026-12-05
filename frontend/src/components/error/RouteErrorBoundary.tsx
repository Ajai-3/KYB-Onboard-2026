import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Home,
  RotateCw,
} from "lucide-react";
import {
  isRouteErrorResponse,
  Link,
  useNavigate,
  useRouteError,
} from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { HttpStatus } from "@/constants/HttpStatus";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface ErrorDetails {
  statusLabel: string;
  title: string;
  message: string;
  technicalText: string;
}

function extractErrorDetails(error: unknown): ErrorDetails {
  const path =
    typeof window !== "undefined" ? window.location.pathname : ROUTE_PATHS.HOME;

  if (isRouteErrorResponse(error)) {
    const detail =
      typeof error.data === "string"
        ? error.data
        : error.data && typeof error.data === "object"
          ? JSON.stringify(error.data, null, 2)
          : error.statusText;

    return {
      statusLabel: `HTTP ${error.status}`,
      title: error.statusText || "Unexpected route error",
      message:
        error.status === HttpStatus.NOT_FOUND
          ? "The requested page could not be found."
          : "The application encountered an error while loading this route.",
      technicalText: [
        `Status: ${error.status} ${error.statusText}`,
        `Path: ${path}`,
        detail ? `Details: ${detail}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  if (error instanceof Error) {
    return {
      statusLabel: error.name || "Application Error",
      title: "Something went wrong",
      message:
        error.message ||
        "An unexpected runtime error interrupted this page.",
      technicalText: [
        `Error: ${error.name}: ${error.message}`,
        `Path: ${path}`,
        error.stack ? `\nStack:\n${error.stack}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  const fallbackText =
    typeof error === "string"
      ? error
      : error
        ? JSON.stringify(error, null, 2)
        : "Unknown error";

  return {
    statusLabel: "Unexpected Error",
    title: "Something went wrong",
    message: "An unexpected error occurred while rendering this route.",
    technicalText: `Path: ${path}\nDetails: ${fallbackText}`,
  };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy copy fallback
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
  return copied;
}

export const RouteErrorBoundary = () => {
  const error = useRouteError();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const details = extractErrorDetails(error);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(details.technicalText);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <div className="bg-hero-grid relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-midnight p-4 text-snow sm:p-6">
      <div
        aria-hidden="true"
        className="hero-dots-layer pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to={ROUTE_PATHS.HOME}
            className="inline-flex items-center gap-2 rounded-ds-xs text-snow transition-opacity duration-instant hover:opacity-85"
          >
            <BrandMark className="text-lime-accent" />
            <span className="text-ds-md font-semibold tracking-tight">
              KYB Onboard
            </span>
          </Link>

          <span className="rounded-ds-pill border border-midnight-80 bg-midnight-95 px-3 py-1 text-ds-xs font-medium text-lime-accent">
            {details.statusLabel}
          </span>
        </div>

        <Card className="gap-5 rounded-ds-lg border border-midnight-80/80 bg-midnight-95/95 p-5 text-snow shadow-2xl ring-0 sm:p-7">
          <CardHeader className="space-y-3 p-0">
            <div className="inline-flex size-10 items-center justify-center rounded-ds-sm border border-midnight-80 bg-midnight text-lime-accent">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <CardTitle className="text-ds-xl font-normal tracking-tight text-snow sm:text-ds-2xl">
                {details.title}
              </CardTitle>
              <CardDescription className="text-ds-sm leading-relaxed text-midnight-20 sm:text-ds-md">
                {details.message}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 p-0">
            <div className="overflow-hidden rounded-ds-sm border border-midnight-80/80 bg-midnight">
              <div className="flex items-center justify-between gap-2 border-b border-midnight-80/70 px-3.5 py-2">
                <span className="text-ds-xs font-medium tracking-wider text-midnight-40 uppercase">
                  Error Details
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="h-7 rounded-ds-pill border-midnight-80 bg-midnight-95 px-3 text-ds-xs font-medium text-snow hover:border-midnight-40 hover:bg-midnight-80 hover:text-snow"
                >
                  {copied ? (
                    <>
                      <Check
                        className="size-3.5 text-lime-accent"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy
                        className="size-3.5 text-lime-accent"
                        aria-hidden="true"
                      />
                      <span>Copy error</span>
                    </>
                  )}
                </Button>
              </div>

              <pre className="max-h-56 overflow-auto p-3.5 font-mono text-ds-xs leading-relaxed whitespace-pre-wrap break-words text-midnight-20">
                {details.technicalText}
              </pre>
            </div>
          </CardContent>

          <Separator className="bg-midnight-80/70" />

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-0 bg-transparent p-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                asChild
                className="group h-10 rounded-ds-pill bg-surface-muted py-1.5 pr-1.5 pl-4 text-ds-sm font-medium text-midnight hover:bg-snow"
              >
                <Link to={ROUTE_PATHS.HOME}>
                  <span>Go to home</span>
                  <span className="inline-flex size-7 items-center justify-center rounded-ds-sm bg-lime-accent text-midnight transition-colors duration-instant group-hover:bg-lime-accent-hover">
                    <Home className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                className="h-10 rounded-ds-pill border-midnight-80 bg-midnight px-4 text-ds-sm font-medium text-snow hover:border-midnight-40 hover:bg-midnight-80 hover:text-snow"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Go back</span>
              </Button>
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={() => window.location.reload()}
              className="h-10 rounded-ds-pill px-4 text-ds-sm font-medium text-midnight-20 hover:bg-midnight hover:text-snow"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              <span>Reload page</span>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default RouteErrorBoundary;
