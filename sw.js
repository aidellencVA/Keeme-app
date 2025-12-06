const CACHE_NAME = 'keeme-static-v3';
const ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './styles/main.css',
    './js/app.js',
    './js/router.js',
    './js/store.js',
    './js/utils/weather.js',
    './js/utils/demo_runner.js',
    './js/pages/home.js',
    './js/pages/onboarding.js',
    './js/pages/schedule.js',
    './js/pages/shopping.js',
    './js/pages/bucketlist.js',
    'https://unpkg.com/lucide@latest'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
    );
    self.skipWaiting(); // Force activation
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            );
        })
    );
    self.clients.claim(); // Take control of all clients
});

self.addEventListener('fetch', (e) => {
    // Network first for development purposes to ensure updates are seen
    e.respondWith(
        fetch(e.request)
            .then((res) => {
                const clone = res.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    // Only cache valid http/https (skip chrome-extension, etc)
                    if (e.request.url.startsWith('http')) {
                        cache.put(e.request, clone);
                    }
                });
                return res;
            })
            .catch(() => caches.match(e.request))
    );
});
