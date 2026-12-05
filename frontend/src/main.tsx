import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Provider } from "react-redux";
import { store } from "@/app/redux/store";
import { router } from "@/app/router/router";
import { RouterProvider } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryProvider } from "@/app/api/providers/QueryClient";
import { Toaster } from "react-hot-toast";
import { AppBootstrap } from "@/components/AppBootstrap";

import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <QueryProvider>
        <TooltipProvider>
          <AppBootstrap>
            <RouterProvider router={router} />
          </AppBootstrap>
          <Toaster position="top-right" />
        </TooltipProvider>
      </QueryProvider>
    </Provider>
  </StrictMode>,
);
