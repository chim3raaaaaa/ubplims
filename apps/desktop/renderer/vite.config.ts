import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
export default defineConfig({
  root: __dirname,
  server: { port: 3001 },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  plugins: [react()],
});
