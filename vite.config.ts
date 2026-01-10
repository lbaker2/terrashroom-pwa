import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode}) => {
  const env = loadEnv(mode, process.cwd(), "");
  const DEVICE_IP = env.VITE_DEVICE_IP || "192.168.1.100";
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.ico", "apple-touch-icon.png", "robots.txt"],
        manifest: {
          name: "Terrashroom Controller",
          short_name: "Terrashroom",
          description: "Control your Terrashroom mushroom cultivation chamber",
          theme_color: "#18181b",
          background_color: "#18181b",
          display: "standalone",
          orientation: "portrait",
          icons: [
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable",
            },
          ],
        },
        workbox: {
          runtimeCaching: [
            {
              urlPattern: /^http:\/\/192\.168\.\d+\.\d+\/.*$/,
              handler: "NetworkFirst",
              options: {
                cacheName: "esphome-api-cache",
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 300,
                },
              },
            },
          ],
        },
      }),
    ],
    server: {
      host: true,
      port: 5173,
      proxy: {
        "/api": {
          target: `http://${DEVICE_IP}`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
        "/events": {
          target: `http://${DEVICE_IP}`,
          changeOrigin: true,
        },
      },
    },
  }
});
