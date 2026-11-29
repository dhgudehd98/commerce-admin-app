import { defineConfig } from "vite";


const BACKEND_URL = "http://localhost:8080";
const LLM_URL = "http://localhost:8081";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    proxy: {

    },
  },
});