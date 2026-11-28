import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In local dev, /api calls are forwarded to the Flask server on port 5000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": "http://localhost:5000" },
  },
});
