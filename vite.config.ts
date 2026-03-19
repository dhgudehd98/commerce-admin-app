import { defineConfig } from "vite";


const BACKEND_URL = "http://localhost:8080";
const BACKEND_URL_FLUX = "http://localhost:8081";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/auth/login": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/member": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/gift": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/api": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/currency": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/kakaoPay": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/exchange": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/card": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/account": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/reservation": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/wallet": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/chat": { target: BACKEND_URL_FLUX, changeOrigin: true, secure: false },
    },
  },
});