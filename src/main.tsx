import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./design/roadmaps.js"; // the Learn in Public family: <kr-roadmaps> and <kr-next-roadmap>
import "./design/world.js"; // the Lantern design system: <kr-world>, <kr-guide>, <kr-recall>, <kr-lantern>
import { App } from "./App";
import "./styles.css";
import "./design/lantern.css"; // last: the shared skin

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
