const CACHE_NAME = 'noe-missao-v3';
const PRECACHE_URLS = [
  '/',
  '/shell.html',
  '/game_core.js',
  '/gileade/abertura.js',
  '/gileade/ajuste-telas.css',
  '/gileade/carcaca.css',
  '/gileade/menus.css',
  '/gileade/casca.js',
  '/gileade/conta.js',
  '/gileade/slots.js',
  '/gileade/sso.js',
  '/gileade/regras.js',
  '/gileade/vibracao.js',
  '/gileade/index.js',
  '/gileade/nucleo.js',
  '/gileade/instalar.js',
  '/gileade/salvar.js',
  '/gileade/suporte.js',
  '/gileade/tela.js',
  '/gileade/voltar.js',
  '/brand/logo-oficial-azul-transparente-v1.png',
  '/src/assets/images/bg_mundo1_floresta_1798440410985.jpg',
  '/src/assets/images/overworld_map_atlas.png',
  '/substage.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/mapa-mundos/MapaDeMundos.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // A versão vem sempre da rede, e o vídeo da abertura toca direto do site
  // As voltas do login trazem um código de uso único: nunca ficam guardadas
  if (url.pathname === '/versao.json' || url.pathname.startsWith('/sso/') || url.pathname.startsWith('/abertura/')) return;
  if (url.origin !== self.location.origin) {
    // Cache Google Fonts opportunistically for offline playback
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdn.tailwindcss.com') {
      event.respondWith(
        caches.open('noe-fonts-v1').then((cache) =>
          cache.match(req).then((hit) => hit || fetch(req).then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          }).catch(() => hit))
        )
      );
    }
    return;
  }

  // Telas, código e estilos: rede primeiro, para não misturar versões; sem internet, usa o guardado
  if (/\.(js|css|webmanifest)$/.test(url.pathname) || req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/')))
    );
    return;
  }

  // Static game assets (sprites, backgrounds, icons): cache-first with background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
