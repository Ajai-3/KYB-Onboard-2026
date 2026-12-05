import { ROUTE_PATHS } from "./routePaths";
import { createBrowserRouter, Navigate } from "react-router-dom";

import { RouteErrorBoundary } from "@/components/error/RouteErrorBoundary";
import NotFound from "@/components/NotFound";
import AuthPage from "@/features/auth/page/AuthPage";
import { RequireRole } from "@/features/auth/components/RequireRole";
import RoleLanding from "@/features/auth/components/RoleLanding";
import BusinessApplicationsPage from "@/features/business/pages/BusinessApplicationsPage";
import BusinessKybPage from "@/features/business/pages/BusinessKybPage";
import { BusinessApplicationFormProvider } from "@/features/business/providers/BusinessApplicationFormProvider";
import BusinessWorkspaceLayout from "@/features/business/layouts/BusinessWorkspaceLayout";
import AdminApplicationsPage from "@/features/admin/pages/AdminApplicationsPage";
import AdminWorkspaceLayout from "@/features/admin/layouts/AdminWorkspaceLayout";
import AdminApplicationReviewPage from "@/features/admin/pages/AdminApplicationReviewPage";
import AdminAiAuditPage from "@/features/admin/pages/AdminAiAuditPage";

export const router = createBrowserRouter([
  {
    path: ROUTE_PATHS.HOME,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        Component: RoleLanding,
      },
      {
        path: ROUTE_PATHS.AUTH.slice(1),
        Component: AuthPage,
      },
      {
        element: <RequireRole role="USER" />,
        children: [
          {
            element: <BusinessApplicationFormProvider />,
            children: [{
              element: <BusinessWorkspaceLayout />,
              children: [
                { path: ROUTE_PATHS.BUSINESS_KYB.slice(1), Component: BusinessKybPage },
                { path: ROUTE_PATHS.BUSINESS_APPLICATIONS.slice(1), Component: BusinessApplicationsPage },
              ],
            }],
          },
        ],
      },
      {
        element: <RequireRole role="ADMIN" />,
        children: [
          { path: ROUTE_PATHS.ADMIN_ROOT_SEGMENT, element: <Navigate to={ROUTE_PATHS.ADMIN_APPLICATIONS} replace /> },
          { element: <AdminWorkspaceLayout />, children: [
            { path: ROUTE_PATHS.ADMIN_APPLICATIONS.slice(1), Component: AdminApplicationsPage },
            { path: ROUTE_PATHS.ADMIN_AI_AUDIT_PATTERN.slice(1), Component: AdminAiAuditPage },
            { path: ROUTE_PATHS.ADMIN_APPLICATIONS_PATTERN.slice(1), Component: AdminApplicationReviewPage },
          ] },
        ],
      },
    ],
  },
  {
    path: ROUTE_PATHS.NOT_FOUND_PATTERN,
    Component: NotFound,
  },
]);
