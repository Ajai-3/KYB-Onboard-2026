import { createBrowserRouter } from "react-router-dom";

import { RouteErrorBoundary } from "@/components/error/RouteErrorBoundary";
import NotFound from "@/components/NotFound";
import AuthPage from "@/features/auth/page/AuthPage";
import Home from "@/features/home/pages/Home";

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "auth",
        Component: AuthPage,
      },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
