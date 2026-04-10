import { defineConfig } from "vite";


const BACKEND_URL = "http://localhost:8080";
const LLM_URL = "http://localhost:8081";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      // auth
      "/auth/login": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/auth/logout": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/auth/refresh": { target: BACKEND_URL, changeOrigin: true, secure: false },

      //product
      // "/product": { target: BACKE옃ND_URL, changeOrigin: true, secure: false },
      "/product/list": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/product/regist": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/product/ai": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/product/wishList": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/product/detail": { target: BACKEND_URL, changeOrigin: true, secure: false },
      // "^/product\\?": { target: BACKEND_URL, changeOrigin: true, secure: false, rewrite: (path) => path },

      // search
      "/search/result": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/search/autoCompletion": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/search/ranking": { target: BACKEND_URL, changeOrigin: true, secure: false },
      "/search/weather": { target: BACKEND_URL, changeOrigin: true, secure: false },

      // auction
      "/auction/list": { target: BACKEND_URL, changeOrigin: true, secure: false },

      //brand
      "/brand/list": { target: BACKEND_URL, changeOrigin: true, secure: false },

      //notification
      "/notification/subscribe": { target: BACKEND_URL, changeOrigin: true, secure: false }
    },
  },
});