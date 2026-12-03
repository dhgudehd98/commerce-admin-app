import { defineConfig } from "vite";


const BACKEND_URL = "http://localhost:8080";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "^/api/chat$": process.env.CHATBOT_BACKEND_URL || "http://localhost:8081",
      "/api": BACKEND_URL,
    },
  },
});