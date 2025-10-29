import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import "./styles/tailwind.css";
import { ToastProvider } from "@/components/genesis/Toast";
import { ConfirmProvider } from "@/components/genesis/ConfirmDialog";
import { badgesStore } from "@/store/badges";

// Seed default badge counts on first run (optional)
badgesStore.useSeed({ inbox: 2, alerts: 0 });

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <ConfirmProvider>
          <AppRoutes />
        </ConfirmProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);
