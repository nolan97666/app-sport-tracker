import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Service worker generated from the files of each build: the whole app is stored on the
 * device, so it opens offline. Data is not involved (it already lives in IndexedDB).
 *
 * A new version is installed in the background and takes over once the app has been
 * fully closed: a running session never mixes files from two versions.
 */
function offlineApp(): Plugin {
  return {
    name: 'offline-app',
    apply: 'build',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((file) => /\.(js|css)$/.test(file));
      const files = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/apple-touch-icon.png', ...built.map((file) => `/${file}`)];
      // New version at every build
      const version = Date.now().toString(36);

      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const CACHE = 'pulse-${version}';
const FILES = ${JSON.stringify(files)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith('pulse-') && key !== CACHE).map((key) => caches.delete(key))),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Every page of the app is the same document
  const key = request.mode === 'navigate' ? '/' : request;
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(key)).then((cached) => cached || fetch(request)),
  );
});
`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineApp()],
});
