

import { defineConfig } from "vite";

export default defineConfig(async () => {
  // dynamically import ESM plugin to avoid require/ESM mismatch
  const { default: react } = await import("@vitejs/plugin-react");
  return {
    plugins: [react()],
  };
});