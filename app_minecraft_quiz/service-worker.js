
const CACHE_NAME = 'minecraft-quiz-ai-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.tsx',
  '/App.tsx',
  '/components/Header.tsx',
  '/components/ProgressBar.tsx',
  '/components/QuestionCard.tsx',
  '/components/ScoreScreen.tsx',
  '/constants.ts',
  '/types.ts'
];

// Evento di installazione: apre la cache e memorizza le risorse principali.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache aperta');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

// Evento fetch: intercetta le richieste di rete.
// Se la risorsa è in cache, la restituisce da lì. Altrimenti, la richiede dalla rete.
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Trovato nella cache, restituisce la risposta dalla cache
        if (response) {
          return response;
        }
        // Non trovato, esegue la richiesta di rete
        return fetch(event.request);
      }
    )
  );
});

// Evento activate: pulisce le vecchie cache non più utilizzate.
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
