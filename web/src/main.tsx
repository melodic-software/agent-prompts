import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/views.css";
import "./styles/cards.css";
import "./styles/markdown.css";
import "./styles/vocabulary.css";
import "./styles/vocab-cards.css";
import "./styles/vocab-panels.css";
import "./styles/vocab-flows.css";
import "./styles/ergonomics.css";
import "./styles/vocab-ergonomics.css";

import { App } from "./App.tsx";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
