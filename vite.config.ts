import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { newsDayPlugin } from "./server/plugin";

export default defineConfig({
  plugins: [react(), newsDayPlugin()],
  server: { host: "127.0.0.1", port: 5173 },
  preview: { host: "127.0.0.1", port: 4173 },
});
