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

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        Component: RoleLanding,
      },
      {
        path: "auth",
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
                { path: "business/kyb", Component: BusinessKybPage },
                { path: "business/applications", Component: BusinessApplicationsPage },
              ],
            }],
          },
        ],
      },
      {
        element: <RequireRole role="ADMIN" />,
        children: [
          { path: "admin", element: <Navigate to="/admin/applications" replace /> },
          { element: <AdminWorkspaceLayout />, children: [
            { path: "admin/applications", Component: AdminApplicationsPage },
            { path: "admin/applications/:applicationId", Component: AdminApplicationReviewPage },
          ] },
        ],
      },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
