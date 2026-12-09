import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Csomagkezelő rendszer",
        short_name: "Csomagkezelő",
        lang: "hu",
        display: "standalone",
        start_url: "/",
        background_color: "#ffffff",
        theme_color: "#14213d",
        icons: [
          { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
    }),
  ],
  server: { port: 5173, strictPort: true, open: true },
  preview: { port: 5173, strictPort: true, open: true },
  test: {
    testTimeout: 15000,
    environment: "jsdom",
    setupFiles: "./tests/setup.js",
    include: ["tests/**/*.test.{js,jsx}"],
  },
});
