import { createBrowserRouter } from "react-router-dom";

import NotFound from "@/components/NotFound";
import Home from "@/features/home/pages/Home";

const RouteErrorBoundary = () => {
  return <div>dummy</div>;
};

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        Component: Home,
      },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
