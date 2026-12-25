// Never cache pages, JSON or files: they hold the user's money data.
// Only the offline page and the built assets are kept on the device.
const CACHE = "kosh-v1";
const OFFLINE_PAGE = "/offline.html";
const ASSETS_PATH = "/build/assets/";
const MAX_ASSETS = 300;

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then((cache) => cache.add(new Request(OFFLINE_PAGE, { cache: "reload" })))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((names) =>
                Promise.all(
                    names.filter((name) => name !== CACHE).map((name) => caches.delete(name)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

const trimAssets = async (cache) => {
    const assets = (await cache.keys()).filter((request) =>
        new URL(request.url).pathname.startsWith(ASSETS_PATH),
    );

    await Promise.all(
        assets
            .slice(0, Math.max(0, assets.length - MAX_ASSETS))
            .map((request) => cache.delete(request)),
    );
};

const storeAsset = async (request, response) => {
    const cache = await caches.open(CACHE);

    await cache.put(request, response);
    await trimAssets(cache);
};

const respondWithAsset = async (event) => {
    const cached = await caches.match(event.request);

    if (cached) {
        return cached;
    }

    const response = await fetch(event.request);

    if (response.status === 200) {
        event.waitUntil(storeAsset(event.request, response.clone()).catch(() => {}));
    }

    return response;
};

const respondWithPage = async (request) => {
    try {
        return await fetch(request);
    } catch (error) {
        const offlinePage = await caches.match(OFFLINE_PAGE);

        if (offlinePage) {
            return offlinePage;
        }

        throw error;
    }
};

self.addEventListener("fetch", (event) => {
    const { request } = event;
    const url = new URL(request.url);

    if (request.method !== "GET" || url.origin !== self.location.origin) {
        return;
    }

    if (url.pathname.startsWith(ASSETS_PATH)) {
        event.respondWith(respondWithAsset(event));
    } else if (request.mode === "navigate") {
        event.respondWith(respondWithPage(request));
    }
});

self.addEventListener("push", (event) => {
    const { title, ...options } = event.data?.json() ?? {};

    event.waitUntil(self.registration.showNotification(title ?? "Kosh", options));
});

const openPage = async (url) => {
    const windows = await self.clients.matchAll({ type: "window" });
    const client = windows.find((client) => client.focused) ?? windows[0];

    if (client) {
        try {
            await client.focus();
            await client.navigate(url);

            return;
        } catch {
            // The window can't be moved to the page, so a new one is opened below.
        }
    }

    await self.clients.openWindow(url);
};

self.addEventListener("notificationclick", (event) => {
    const url = new URL(event.notification.data?.url ?? "/space/dashboard", self.location.origin);

    event.notification.close();

    if (url.origin === self.location.origin) {
        event.waitUntil(openPage(url.href));
    }
});
