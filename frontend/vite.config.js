import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// PWA: Workbox erzeugt bei jedem Build einen neuen sw.js mit Precache-Liste
// (Hash pro Datei). Damit lädt die App offline, und nach einem Deploy wird die
// neue Version automatisch übernommen — veraltete Bundles bleiben nicht hängen.
// API-Aufrufe (api.invoiq.de) werden NIE gecacht: Rechnungsdaten kommen immer
// live vom Server.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // Registrierung in src/main.jsx, nicht in der nativen App
      manifest: false, // bestehendes public/manifest.json wird weiterverwendet
      includeAssets: ['manifest.json', 'icons/*.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/v1\//, /^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname.startsWith('api.') || url.pathname.startsWith('/v1/'),
            handler: 'NetworkOnly',
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  server: { port: 5173, proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } } }
})
