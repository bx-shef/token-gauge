import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { getIcons } from '@iconify/utils'
import { icons } from '@bxshefby/icons-json'
import { starterIcons } from './src/utils/starterIcons'
import b24ui from '@bxshefby/b24ui-nuxt/vite'

function offlineCache(): Plugin {
  return {
    name: 'token-gauge-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const publicFiles = readdirSync('public', { withFileTypes: true }).filter(file => file.isFile()).map(file => file.name)
      const files = [...new Set(['index.html', ...Object.keys(bundle), ...publicFiles])].map(file => '/' + file)
      const version = createHash('sha256')
        .update(files.join('|'))
      for (const item of Object.values(bundle)) version.update(item.type === 'asset' ? item.source : item.code)
      for (const file of publicFiles) version.update(readFileSync('public/' + file))
      const cacheName = 'token-gauge-' + version.digest('hex').slice(0, 16)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `
const CACHE = ${JSON.stringify(cacheName)};
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('token-gauge-') && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.open(CACHE).then(cache => cache.match('/index.html'))));
  } else if (FILES.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.pathname, { ignoreVary: true })).then(response => response || fetch(event.request)));
  }
});
`
      })
    }
  }
}

export default defineConfig({
  define: {
    __STARTER_ICON_DATA__: JSON.stringify(getIcons(icons, Object.values(starterIcons).map(name => name.slice('bx24:'.length))))
  },
  plugins: [vue(), b24ui(), offlineCache()],
  resolve: { dedupe: ['vue', 'vue-router'] }
})
