import AcademySessionProvider from "./security/AcademySessionProvider.jsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import App from "./App.jsx";
import "./index.css";

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>

    <HelmetProvider>

      <BrowserRouter>

        <AcademySessionProvider>
          <App />
        </AcademySessionProvider>

      </BrowserRouter>

    </HelmetProvider>

  </StrictMode>
);