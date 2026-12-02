/*
 * PONTO DE ENTRADA DO SITE  (apps/web/src/main.tsx)
 * Pega a <div id="root"> do index.html e desenha o App dentro dela.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
