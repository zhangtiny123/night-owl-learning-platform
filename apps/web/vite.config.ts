import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const moduleId = id.replaceAll("\\", "/");

          if (moduleId.endsWith("/src/data/mockPlatform.ts")) {
            return "legacy-fixtures";
          }
          if (moduleId.endsWith("/src/data/platformServerState.ts")) {
            return "legacy-state";
          }
          if (
            moduleId.includes("/node_modules/react/") ||
            moduleId.includes("/node_modules/react-dom/") ||
            moduleId.includes("/node_modules/scheduler/")
          ) {
            return "react";
          }
          if (moduleId.includes("/node_modules/@tanstack/")) {
            return "tanstack";
          }
          if (moduleId.includes("/node_modules/lucide-react/")) {
            return "icons";
          }
          if (moduleId.includes("/node_modules/zod/")) {
            return "validation";
          }
          if (
            moduleId.includes("/node_modules/react-hook-form/") ||
            moduleId.includes("/node_modules/@hookform/")
          ) {
            return "forms";
          }
          if (moduleId.includes("/node_modules/@radix-ui/")) {
            return "radix";
          }

          return undefined;
        }
      }
    }
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000"
      },
      "/school-content": {
        rewrite: (path) => path.replace(/^\/school-content/, "/learn"),
        target: "http://127.0.0.1:8090"
      }
    }
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: "./src/test/setup.ts"
  }
});
