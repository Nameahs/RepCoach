import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In local dev, /api calls are forwarded to the Flask server on port 5000.
// allowedHosts lets a phone reach the dev server through an HTTPS tunnel
// (the mic only works on https:// or localhost).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": "http://localhost:5000" },
    allowedHosts: [".trycloudflare.com", ".ngrok-free.app"],
  },
});
