import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./styles/tokens.css";
import "./styles/hues.css";
import "./styles/controls.css";
import "./styles/rows.css";
import "./styles/frame.css";
import "./styles/head.css";
import "./styles/bar.css";
import "./styles/markdown.css";
import "./styles/prompts.css";
import "./styles/reading.css";
import "./styles/vocabulary.css";
import "./styles/collection.css";
import "./styles/learn.css";
import "./styles/search.css";
import "./styles/windows.css";

import { App } from "./App.tsx";
import { hueRules } from "./look/look.ts";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

const hues = new CSSStyleSheet();
hues.replaceSync(hueRules());
document.adoptedStyleSheets = [hues];

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
