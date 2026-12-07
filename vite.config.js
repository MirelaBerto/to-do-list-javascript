import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const BASE = '/to-do-list-javascript/';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      // Nova versão é baixada em segundo plano e usada na próxima vez que o app abrir.
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Planner | MB',
        short_name: 'Planner',
        description: 'Planner pessoal: anote do seu jeito e veja o que fazer hoje.',
        lang: 'pt-BR',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ececec',
        theme_color: '#ececec',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: `${BASE}index.html`,
        // Só as fontes do alfabeto latino entram no cache offline.
        globIgnores: ['**/*cyrillic*', '**/*greek*', '**/*vietnamese*'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'jsdom',
  },
});
