
const CACHE_NAME = "church-cms-v1";

const ASSETS_TO_CACHE = [
    "/manifest.json",
    "/icons/icon-192x192.png", // Assuming these exist or will exist
    "/icons/icon-512x512.png"
];

// Install Event - Cache Static Assets
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            // We don't strictly enforce these to fail the install if missing,
            // as some icons might be dynamic or placeholders.
            return cache.addAll(ASSETS_TO_CACHE).catch(err => console.log("SW: Cache addAll error", err));
        })
    );
    self.skipWaiting();
});

// Activate Event - Clean up old caches
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch Event
self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);

    // 1. API Calls / Server Actions (Network First, fall back to nothing/error)
    // We generally don't want to cache API responses aggressively for this app 
    // as it relies on fresh data (posts, chats).
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/data/")) {
        event.respondWith(
            fetch(event.request).catch(() => {
                // Optional: Return a fallback JSON if totally offline
                return new Response(JSON.stringify({ error: "Offline" }), {
                    headers: { "Content-Type": "application/json" }
                });
            })
        );
        return;
    }

    // 2. Static Assets (Images, JS, CSS) -> Stale While Revalidate
    if (
        url.pathname.startsWith("/_next/static/") ||
        url.pathname.match(/\.(png|jpg|jpeg|svg|ico|css|js)$/)
    ) {
        event.respondWith(
            caches.match(event.request).then((cachedResponse) => {
                const fetchPromise = fetch(event.request).then((networkResponse) => {
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, networkResponse.clone());
                    });
                    return networkResponse;
                });
                return cachedResponse || fetchPromise;
            })
        );
        return;
    }

    // 3. Navigation (HTML Pages) -> Network First, fall back to Cache
    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request)
                .then((networkResponse) => {
                    return caches.open(CACHE_NAME).then((cache) => {
                        // Cache the page we just visited
                        cache.put(event.request, networkResponse.clone());
                        return networkResponse;
                    });
                })
                .catch(() => {
                    return caches.match(event.request).then((cachedResponse) => {
                        // If we have a cached page, return it
                        if (cachedResponse) return cachedResponse;
                        // Otherwise, maybe return a dedicated "offline.html" if we had one
                        // return caches.match("/offline"); 
                        return new Response("You are offline.", { status: 200, headers: { "Content-Type": "text/html" } });
                    });
                })
        );
        return;
    }
});
