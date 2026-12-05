import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useState } from "react";
import { LogOut, Menu, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useAppSelector } from "@/app/redux/hooks";
import { useLogoutMutation } from "@/features/auth/hooks/useLogoutMutation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProfileMenuProps {
  name?: string;
  onLogout: () => void;
  isLoggingOut: boolean;
}

const ProfileMenu = ({ name, onLogout, isLoggingOut }: ProfileMenuProps) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open profile menu"
        className="size-10 rounded-full p-0 hover:bg-midnight-80"
      >
        <Avatar className="size-9 border border-midnight-40 bg-lime-accent text-midnight">
          <AvatarFallback className="bg-lime-accent text-midnight">
            {name ? (
              name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part.charAt(0).toUpperCase())
                .join("")
            ) : (
              <UserRound className="size-4" aria-hidden="true" />
            )}
          </AvatarFallback>
        </Avatar>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="min-w-44">
      <DropdownMenuLabel>{name || "Your account"}</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={onLogout} disabled={isLoggingOut}>
        <LogOut aria-hidden="true" />
        {isLoggingOut ? "Signing out…" : "Log out"}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export const HomeNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const user = useAppSelector((state) => state.auth.user);
  const isAuthenticated = useAppSelector(
    (state) => state.auth.isAuthenticated,
  );
  const logoutMutation = useLogoutMutation();
  const location = useLocation();
  const isHome = location.pathname === ROUTE_PATHS.HOME;
  const handleLogout = () => setLogoutConfirmOpen(true);
  const confirmLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => setLogoutConfirmOpen(false),
    });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-midnight-80/60 bg-midnight/95 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between gap-ds-3 px-4 sm:px-6 lg:px-8">
        <Link
          to={isHome ? "#top" : ROUTE_PATHS.HOME}
          className="inline-flex items-center gap-ds-2 rounded-ds-xs text-snow transition-opacity duration-instant hover:opacity-85"
        >
          <BrandMark />
          <span className="text-ds-sm font-semibold tracking-tight sm:text-ds-md">
            KYB Onboard
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-ds-5 md:flex"
        >
          {isHome && NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="rounded-ds-xs px-ds-1 py-1 text-ds-sm text-midnight-20 transition-colors duration-instant hover:text-snow">{item.label}</a>
          ))}
          {isAuthenticated && user?.role === "USER" && <>
            <Link to={ROUTE_PATHS.BUSINESS_KYB} className="rounded-ds-xs px-ds-1 py-1 text-ds-sm text-lime-accent transition-colors duration-instant hover:text-lime-accent-hover">Business verification</Link>
            <Link to={ROUTE_PATHS.BUSINESS_APPLICATIONS} className="rounded-ds-xs px-ds-1 py-1 text-ds-sm text-midnight-20 transition-colors duration-instant hover:text-snow">My applications</Link>
          </>}
          {isAuthenticated && user?.role === "ADMIN" && <Link to={ROUTE_PATHS.ADMIN_APPLICATIONS} className="rounded-ds-xs px-ds-1 py-1 text-ds-sm text-lime-accent transition-colors duration-instant hover:text-lime-accent-hover">Review dashboard</Link>}
        </nav>

        <div className="hidden items-center gap-ds-3 md:flex">
          {isAuthenticated ? (
            <ProfileMenu
              name={user?.name}
              onLogout={handleLogout}
              isLoggingOut={logoutMutation.isPending}
            />
          ) : (
            <>
              <Link
                to={ROUTE_PATHS.AUTH}
                className="rounded-ds-xs px-ds-2 py-1 text-ds-sm text-midnight-20 transition-colors duration-instant hover:text-snow"
              >
                Sign in
              </Link>
              <Button
                asChild
                className="h-9 rounded-ds-pill bg-surface-muted px-ds-5 text-ds-sm font-medium text-midnight hover:bg-snow"
              >
                <Link to={ROUTE_PATHS.AUTH}>Get started</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {isAuthenticated && (
            <ProfileMenu
              name={user?.name}
              onLogout={handleLogout}
              isLoggingOut={logoutMutation.isPending}
            />
          )}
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
                {NAV_ITEMS.map((item) => isHome ? (
                  <a key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className="rounded-ds-xs px-ds-2 py-ds-2 text-ds-md text-midnight-20 transition-colors duration-instant hover:bg-midnight-95 hover:text-snow">{item.label}</a>
                ) : (
                  <Link key={item.href} to={`/${item.href}`} onClick={() => setMobileMenuOpen(false)} className="rounded-ds-xs px-ds-2 py-ds-2 text-ds-md text-midnight-20 transition-colors duration-instant hover:bg-midnight-95 hover:text-snow">{item.label}</Link>
                ))}
                <div className="mt-ds-3 flex flex-col gap-ds-2 border-t border-midnight-80/70 pt-ds-3">
                  {isAuthenticated && user?.role === "USER" ? <>
                    <Button asChild className="h-10 w-full rounded-ds-pill bg-lime-accent text-midnight hover:bg-lime-accent-hover"><Link to={ROUTE_PATHS.BUSINESS_KYB} onClick={() => setMobileMenuOpen(false)}>Business verification</Link></Button>
                    <Button variant="outline" asChild className="h-10 w-full rounded-ds-pill border-midnight-80 bg-midnight-95 text-snow hover:bg-midnight-80"><Link to={ROUTE_PATHS.BUSINESS_APPLICATIONS} onClick={() => setMobileMenuOpen(false)}>My applications</Link></Button>
                  </> : isAuthenticated && user?.role === "ADMIN" ? <Button asChild className="h-10 w-full rounded-ds-pill bg-lime-accent text-midnight hover:bg-lime-accent-hover"><Link to={ROUTE_PATHS.ADMIN_APPLICATIONS} onClick={() => setMobileMenuOpen(false)}>Review dashboard</Link></Button> : <>
                    <Button asChild className="h-10 w-full rounded-ds-pill bg-surface-muted text-midnight hover:bg-snow"><Link to={ROUTE_PATHS.AUTH} onClick={() => setMobileMenuOpen(false)}>Get started</Link></Button>
                    <Button variant="outline" asChild className="h-10 w-full rounded-ds-pill border-midnight-80 bg-midnight-95 text-snow hover:bg-midnight-80"><Link to={ROUTE_PATHS.AUTH} onClick={() => setMobileMenuOpen(false)}>Sign in</Link></Button>
                  </>}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <ConfirmationDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title="Log out?"
        description="Are you sure you want to log out of your account?"
        confirmLabel="Log out"
        confirmingLabel="Logging out…"
        cancelLabel="Stay signed in"
        isConfirming={logoutMutation.isPending}
        onConfirm={confirmLogout}
      />
    </header>
  );
};
