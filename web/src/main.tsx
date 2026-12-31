import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./styles/tokens.css";
import "./styles/controls.css";
import "./styles/frame.css";
import "./styles/bar.css";
import "./styles/markdown.css";
import "./styles/prompts.css";
import "./styles/reading.css";
import "./styles/vocabulary.css";
import "./styles/search.css";
import "./styles/windows.css";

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
