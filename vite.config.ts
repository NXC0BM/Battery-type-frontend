import { existsSync, readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ mode }) => {
  const settings = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
  const stage = Number(settings.VITE_BATTERY_TYPE_STAGE || 8);
  const key = ".cert/battery_type-key.pem", cert = ".cert/battery_type-cert.pem";
  return {
  base: "./",
  plugins: [
    react(),
    ...(stage >= 7 ? [VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Типы аккумуляторов",
        short_name: "battery_type",
        theme_color: "#fc8507",
        background_color: "#eeeeee",
        display: "standalone",
        icons: [
          {
            src: "battery-type-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,svg,jpg,png}"],
      },
    })] : []),
  ],
  server: {
    port: 5401,
    strictPort: true,
    https: stage >= 7 && settings.BATTERY_TYPE_HTTP !== "1" && existsSync(key) && existsSync(cert) ? { key: readFileSync(key), cert: readFileSync(cert) } : undefined,
    host: true,
    proxy: {
      "/api": { target: settings.BATTERY_TYPE_API_TARGET || "http://127.0.0.1:5400", changeOrigin: true },
      "/battery_type_media": { target: settings.BATTERY_TYPE_MINIO_TARGET || "http://127.0.0.1:59000", changeOrigin: true, rewrite: path => path.replace(/^\/battery_type_media/, "") },
    },
  },
  worker: { format: "es" },
};
});
