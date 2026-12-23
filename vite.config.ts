/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";
import tsConfigPaths from "vite-tsconfig-paths";

const isCloudflareProductionBuild = process.env.CF_PAGES_BRANCH === "main";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    sourcemap: isCloudflareProductionBuild,
  },
  plugins: [react(), svgr(), tsConfigPaths()],
  define: {
    APP_VERSION: JSON.stringify(process.env.npm_package_version),
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/tests/setup.ts"],
    globals: true,
    // Component tests drive dialogs with userEvent; on the shared build
    // machines the slower ones pass 5s.
    testTimeout: 15000,
    // Without pre-bundling, every test file loads Phosphor's thousands of
    // icon modules one by one, which was about a fifth of the suite's time.
    deps: {
      optimizer: { web: { enabled: true, include: ["@phosphor-icons/react"] } },
    },
  },
});
