import { useState } from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_ITEMS } from "@/features/home/data/homeContent";

const BrandMark = () => (
  <svg
    width="20"
    height="14"
    viewBox="0 0 20 14"
    fill="none"
    aria-hidden="true"
    className="shrink-0 text-surface-muted"
  >
    <path
      d="M1 2L5 12H8L4 2H1ZM7.5 2L11.5 12H14.5L10.5 2H7.5ZM14 2L17 9.5L19 7L17 2H14Z"
      fill="currentColor"
    />
  </svg>
);

export const HomeNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-midnight-80/60 bg-midnight/95 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between gap-ds-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex items-center gap-ds-2 rounded-ds-xs text-snow transition-opacity duration-instant hover:opacity-85"
        >
          <BrandMark />
          <span className="text-ds-sm font-semibold tracking-tight sm:text-ds-md">
            KYB Onboard
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-ds-5 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-ds-xs px-ds-1 py-1 text-ds-sm text-midnight-20 transition-colors duration-instant hover:text-snow"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-ds-3 md:flex">
          <a
            href="#lifecycle"
            className="rounded-ds-xs px-ds-2 py-1 text-ds-sm text-midnight-20 transition-colors duration-instant hover:text-snow"
          >
            Reviewer Queue
          </a>
          <Button
            asChild
            className="h-9 rounded-ds-pill bg-surface-muted px-ds-5 text-ds-sm font-medium text-midnight hover:bg-snow"
          >
            <a href="#workflow">Get started</a>
          </Button>
        </div>

        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="border-midnight-80 bg-midnight-95 text-snow hover:bg-midnight-80 hover:text-snow"
              >
                <Menu className="size-4" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-midnight-80 bg-midnight text-snow"
            >
              <SheetHeader>
                <SheetTitle className="flex items-center gap-ds-2 text-snow">
                  <BrandMark />
                  KYB Onboard
                </SheetTitle>
                <SheetDescription className="text-midnight-40">
                  Business verification and AI-assisted onboarding portal.
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-ds-2 px-ds-4"
              >
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-ds-xs px-ds-2 py-ds-2 text-ds-md text-midnight-20 transition-colors duration-instant hover:bg-midnight-95 hover:text-snow"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="mt-ds-3 flex flex-col gap-ds-2 border-t border-midnight-80/70 pt-ds-3">
                  <Button
                    asChild
                    className="h-10 w-full rounded-ds-pill bg-surface-muted text-midnight hover:bg-snow"
                  >
                    <a
                      href="#workflow"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Get started
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="h-10 w-full rounded-ds-pill border-midnight-80 bg-midnight-95 text-snow hover:bg-midnight-80"
                  >
                    <a
                      href="#lifecycle"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Reviewer Queue
                    </a>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
