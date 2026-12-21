import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-64.png', 'icon-192.png', 'icon-512.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,woff2}', 'art/ic/*.webp', 'art/sq/state-offline-*.webp'],
        // Paintings are fetched when a screen needs them, then kept for offline use. Icons and the
        // "you are offline" picture are stored up front, since they are needed when nothing can be fetched.
        runtimeCaching: [{ urlPattern: /\/art\/.*\.webp$/, handler: 'CacheFirst', options: { cacheName: 'art', expiration: { maxEntries: 300 } } }],
        maximumFileSizeToCacheInBytes: 6_000_000 },
      manifest: {
        name: 'Mentr', short_name: 'Mentr',
        description: 'From Sri Lanka to Germany, with one advisor all the way.',
        theme_color: '#083B33', background_color: '#083B33', display: 'standalone', orientation: 'any', start_url: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  build: { target: 'es2020', rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom'], motion: ['motion/react'] } } } },
  preview: { host: 'localhost', port: 4173, strictPort: true },
  server: { host: 'localhost', port: 5173 },
  test: { include: ['src/**/*.test.ts'] },
} as never)
