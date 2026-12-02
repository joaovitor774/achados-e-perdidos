/*
 * CONFIGURAÇÃO DO VITE  (apps/web/vite.config.ts)
 * O Vite liga o site em http://localhost:5173 durante o desenvolvimento.
 */
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // "Proxy": todo pedido que começa com /api é repassado para a API (porta 3333).
    // Assim o site e a API parecem estar no mesmo endereço e não precisamos de CORS.
    proxy: {
      "/api": "http://localhost:3333",
    },
  },
});
