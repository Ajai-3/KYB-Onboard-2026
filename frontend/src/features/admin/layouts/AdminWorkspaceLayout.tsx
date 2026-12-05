import { ROUTE_PATHS } from "@/app/router/routePaths";
import { useState } from "react";
import { ArrowLeft, ClipboardList, LogOut, Menu, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useMatch } from "react-router-dom";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useAppSelector } from "@/app/redux/hooks";
import { useLogoutMutation } from "@/features/auth/hooks/useLogoutMutation";

function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="border-b border-white/10 px-5 py-6">
        <Link to={ROUTE_PATHS.ADMIN_APPLICATIONS} onClick={onNavigate} className="flex items-center gap-3 text-snow">
          <span className="flex size-10 items-center justify-center rounded-ds-sm bg-lime-accent text-midnight">
            <BrandMark className="text-midnight" />
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-tight">KYB Onboard</span>
            <span className="mt-0.5 block text-xs text-midnight-40">Reviewer workspace</span>
          </span>
        </Link>
      </div>
      <nav aria-label="Admin navigation" className="space-y-2 px-3 py-6">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-midnight-40">Workspace</p>
        <NavLink
          to={ROUTE_PATHS.ADMIN_APPLICATIONS}
          onClick={onNavigate}
          className={({ isActive }) => `flex items-center gap-3 rounded-ds-sm px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? "bg-lime-accent text-midnight" : "text-midnight-20 hover:bg-white/5 hover:text-snow"}`}
        >
          <ClipboardList className="size-4" aria-hidden="true" />
          Applications
        </NavLink>
      </nav>
      <div className="mt-auto border-t border-white/10 px-5 py-4 text-xs leading-5 text-midnight-40">
        Human review stays in control. AI findings are advisory.
      </div>
    </>
  );
}

export default function AdminWorkspaceLayout() {
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const logout = useLogoutMutation();
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  const auditMatch = useMatch(ROUTE_PATHS.ADMIN_AI_AUDIT_PATTERN);
  const applicationId = auditMatch?.params.applicationId;
  const isReviewDetail = location.pathname !== ROUTE_PATHS.ADMIN_APPLICATIONS;
  const isAuditPage = location.pathname.endsWith("/ai-audit");
  const backPath = isAuditPage && applicationId ? ROUTE_PATHS.adminApplication(applicationId) : ROUTE_PATHS.ADMIN_APPLICATIONS;

  return (
    <div className="min-h-screen bg-snow text-midnight">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-midnight-95 lg:flex">
        <AdminSidebar />
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <button className="absolute inset-0 bg-black/60" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative flex h-full w-[min(20rem,85vw)] flex-col border-r border-white/10 bg-midnight-95">
            <Button variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="absolute right-3 top-3 text-snow hover:bg-white/10 hover:text-snow">
              <X />
            </Button>
            <AdminSidebar onNavigate={() => setMobileNavOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-midnight-20/70 bg-snow/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40 lg:hidden">
              <Menu />
            </Button>
            {isReviewDetail && <Link to={backPath} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-midnight-80 hover:text-midnight"><ArrowLeft className="size-4" /><span className="hidden sm:inline">{isAuditPage ? "Back to application" : "Back to queue"}</span><span className="sm:hidden">{isAuditPage ? "Review" : "Queue"}</span></Link>}
            {isReviewDetail && <span className="h-7 w-px bg-midnight-20" aria-hidden="true" />}
            <div>
              <p className="text-xs text-midnight-60">Reviewer workspace</p>
              <p className="text-sm font-semibold">{isAuditPage ? "AI audit trail" : isReviewDetail ? "Application review" : "Applications"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-midnight-80 sm:inline">{user?.name}</span>
            <Button variant="outline" onClick={() => setLogoutOpen(true)} className="border-midnight-20 bg-white text-midnight hover:bg-midnight-20/40">
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>
        <div className="px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </div>

      <ConfirmationDialog open={logoutOpen} onOpenChange={setLogoutOpen} title="Sign out?" description="You will need to sign in again to review applications." confirmLabel="Sign out" cancelLabel="Stay here" confirmingLabel="Signing out…" isConfirming={logout.isPending} onConfirm={() => logout.mutate()} />
    </div>
  );
}
