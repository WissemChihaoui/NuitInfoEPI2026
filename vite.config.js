import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3046" } }, // casino API (npm run server)
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules[\/](react|react-dom|scheduler)[\/]/.test(id)) return "react";
          if (/node_modules[\/](three|three-stdlib|@react-three|postprocessing|troika|camera-controls|maath|meshline|stats-gl|@monogrid)/.test(id)) return "three";
        },
      },
    },
  },
});
