import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// `vite` does not run Vercel functions, so serve /api/chat from api/chat.ts in dev.
const devChatApi = (mode: string): Plugin => ({
  name: "dev-chat-api",
  apply: "serve",
  configureServer(server) {
    // What api/chat.ts reads from the environment on Vercel.
    const env = loadEnv(mode, process.cwd(), ["ANTHROPIC_", "VITE_PUBLIC_POSTHOG_"]);
    for (const [name, value] of Object.entries(env)) process.env[name] ??= value;

    server.middlewares.use("/api/chat", async (req, res) => {
      const reply = Object.assign(res, {
        status: (code: number) => {
          res.statusCode = code;
          return reply;
        },
        json: (body: unknown) => {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
          return reply;
        },
      });

      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
        const { default: handler } = await server.ssrLoadModule("/api/chat.ts");
        await handler(Object.assign(req, { body }), reply);
      } catch (error) {
        console.error(error);
        reply.status(500).json({ error: "Dev API error" });
      }
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: parseInt(process.env.PORT ?? '5173', 10),
  },
  plugins: [
    react(),
    devChatApi(mode),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "icons/*.png"],
      manifest: {
        name: "Italica — Luxury Lingerie",
        short_name: "Italica",
        description: "Premium Italian lingerie crafted in Milano.",
        theme_color: "#000000",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg}"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/storage\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "supabase-images",
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts-stylesheets" },
          },
        ],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
