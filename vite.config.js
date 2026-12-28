import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
  // Chemins relatifs : l'app est servie dans un sous-dossier par GitHub Pages.
  base: './',
  define: { __VERSION_BUILD__: JSON.stringify(new Date().toISOString()) },
  plugins: [
    react(),
    VitePWA({
      disable: mode === 'essai',
      // « prompt » et non « autoUpdate » : un rechargement automatique ferait
      // perdre une histoire en cours de saisie.
      registerType: 'prompt',
      injectRegister: null,
      workbox: { globPatterns: ['**/*.{js,mjs,css,html,png,woff2}'], navigateFallback: 'index.html', maximumFileSizeToCacheInBytes: 3 * 1024 * 1024 },
      manifest: {
        name: 'CAJAC-Mémoire',
        short_name: 'CAJAC-Mémoire',
        description: 'Apprendre à retenir : leçons, tests, cartes à revoir et histoires.',
        lang: 'fr',
        start_url: '.',
        display: 'standalone',
        background_color: '#1c4a35',
        theme_color: '#1c4a35',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}));
