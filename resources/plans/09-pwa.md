# PWA

Turning Kosh into an installable app that opens from the home screen, survives a lost connection without a blank page, and (later) sends push notifications. No app store and no second codebase: the Laravel/Inertia app stays the only app, so every deploy updates the installed app straight away.

What's there already: `public/site.webmanifest` (`display: standalone`, `start_url: /space/dashboard`) is linked from `app.blade.php`, the viewport has `viewport-fit=cover`, the tab bar and header respect the safe areas, and `theme-color` follows the light/dark setting. What's missing: proper icons, a service worker, an offline page, an install prompt, and push.

The rule for the whole plan: **never cache user data on the device.** Pages and Inertia responses carry balances and transactions, and a phone can be shared or lost, so the service worker only caches the built JS/CSS/fonts and one static offline page. Every page still comes from the server, always fresh.

The order to build them in: manifest and icons (1–2) → service worker and offline page (3–5) → install prompt (6) → standalone polish (7) → push notifications (8, a separate decision since it needs a new package). Steps 1–7 need no new dependencies.

## Install

## [ ] 1. Manifest: real icons and the missing fields

Android only offers to install with a 192px and a 512px PNG, and its launcher crops icons into a circle or squircle, so it needs a maskable one too. Today the manifest has the SVG and a 166px PNG only.

- Make `public/icons/icon-192.png`, `icon-512.png` and `icon-maskable-512.png` from the logo. The maskable one keeps the logo inside the middle 80% (the safe zone) on the brand background, so nothing gets cut off.
- Replace `apple-touch-icon.png` with a 180px version (what iPhones use) on a solid background: iOS fills transparency with black.
- Add to the manifest:
    - `"id": "/dashboard"`, so the install stays the same app if `start_url` ever changes.
    - `"description"`, `"lang": "en"`, `"dir": "ltr"`, `"categories": ["finance"]`.
    - `"orientation": "portrait"`: the layout is built for portrait on phones; tablets ignore it.
    - `"icons"`: the three PNGs, with `"purpose": "maskable"` on the maskable one. Keep the SVG.
- `background_color` stays `#fdfcfc`. It's the splash colour Android shows while the app starts, and the manifest can't switch it for dark mode.

## [ ] 2. Shortcuts and iOS meta tags

- Manifest `"shortcuts"` (long-press the app icon on Android): New transaction (`/space/tracking/transactions/create`), Transactions (`/space/tracking/transactions`), Budgets (`/space/tracking/budgets`). Each with a 96px icon.
- In `app.blade.php`:
    - `<meta name="apple-mobile-web-app-title" content="Kosh">`, so the home-screen label isn't the page title.
    - `<meta name="mobile-web-app-capable" content="yes">`, so iOS opens it full screen.
    - `<meta name="apple-mobile-web-app-status-bar-style" content="default">`. `black-translucent` would draw the page under the status bar, and the header doesn't pad for the top safe area yet; keep `default` unless that's added.
- iOS splash screens (`apple-touch-startup-image`, one per screen size) are skipped: without them iOS shows the background colour for a moment, which is fine.

## Offline

## [ ] 3. Service worker

A small hand-written `public/sw.js`, not `vite-plugin-pwa` or Workbox: there's very little to cache, and it avoids a new dependency.

- It lives in `public/`, so it's served from `/sw.js` and its scope is the whole site.
- **Install:** cache `/offline.html` plus its logo, and call `skipWaiting()`.
- **Activate:** delete caches from older versions (the cache name has a version, e.g. `kosh-v1`) and call `clients.claim()`.
- **Fetch**, in this order:
    1. Anything that isn't a `GET`, or is cross-origin: leave it to the network.
    2. `/build/assets/*`: cache-first. Vite puts a content hash in every file name, so a cached file can never be stale; a new deploy just has new names.
    3. Page loads (`request.mode === "navigate"`): network only, and on failure answer with the cached `/offline.html`.
    4. Everything else, including Inertia visits (`X-Inertia` header), `/space/files/*` and JSON: network only, never cached.
- Old asset files pile up across deploys. On activate, also drop `/build/assets/*` entries the current pages no longer use, or simply bump the cache version now and then.
- Serve `sw.js` with `Cache-Control: no-cache` (in the web server config on the production host), so browsers pick up a new version at once. Browsers also check for one themselves at least once every 24 hours.

## [ ] 4. Register it, in production only

- Register from `app.tsx`: `if (env.PROD && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js")` after the page loads.
- Not in dev: a service worker would fight Vite's hot reload. To try it, use a production build.
- On logout, nothing to clear, since nothing personal is cached. A short check in the logout handler is still worth adding later if anything personal is ever cached.

## [ ] 5. Offline page and lost connection

- `public/offline.html`: a plain static page with the logo, "You're offline", "Kosh needs a connection to show your accounts", and a Try again button that reloads. Inline CSS only, light and dark via `prefers-color-scheme`, since the app's CSS may not be cached.
- Inside the running app, a lost connection doesn't load a page; an Inertia visit fails instead. Listen to Inertia's `networkError` event and show a toast ("You're offline. Check your connection and try again.") instead of the error dialog.
- An offline banner from `navigator.onLine` is optional; the toast covers the case that matters.

## Install prompt

## [ ] 6. "Install app" in the app

- **Android / desktop Chrome and Edge:** listen for `beforeinstallprompt`, keep the event, and show an "Install app" item on the More page, in the user menu and in the command palette. Clicking it calls `prompt()`. Hide it after `appinstalled`.
- **iPhone Safari:** there's no install event. When the browser is iOS Safari and the app isn't installed, the same item opens a small sheet: "Tap Share, then Add to Home Screen", with the share icon.
- **Already installed:** `matchMedia("(display-mode: standalone)")` or `navigator.standalone` on iOS. Hide every install item there.
- A `use-install-prompt` hook keeps this in one place for all three entry points.
- No pop-up on first visit: an unasked install prompt is easy to dismiss for good.

## [ ] 7. Standalone polish

- **Staying logged in:** an installed iOS app has its own cookies, separate from Safari, so users log in once more after installing. `session.lifetime` is 120 minutes, so without "Remember me" they'd log in every time. Tick "Remember me" by default when the page runs standalone (`remember: false` today in `pages/auth/login.tsx`).
- **No browser back button:** inner pages already have the back arrow in the header. Check that every page reachable from a link has a way back, especially show pages opened from notifications.
- **External links** already open with `target="_blank"`, so they leave the app for the browser.
- **Pull to refresh:** iOS standalone has none. It isn't needed for now since data reloads on every visit; note it if users ask.
- **Overscroll:** add `overscroll-behavior-y: none` on the body in standalone only (`@media (display-mode: standalone)`) so the page doesn't bounce away from the tab bar.

## Push notifications

## [ ] 8. Web Push (separate decision)

The four notifications (budget exceeded, recurring transaction due, import finished, welcome) today only go to the database and the bell. Push would send them to the phone's lock screen. **This needs a new package**, so it waits for a yes.

- Package: `laravel-notification-channels/webpush`. It adds a `push_subscriptions` table and a `webpush` channel.
- VAPID keys with `php artisan webpush:vapid`, stored in `.env`.
- A Notifications section in settings with a "Push on this device" switch. Turning it on asks for permission (only from a tap, never on load), subscribes with the public key and posts the subscription to a new controller. Turning it off deletes it.
- Add `webpush` to `via()` and a `toWebPush()` to each notification, using its existing `title`, `body` and `url`.
- In `sw.js`: a `push` handler that shows the notification, and `notificationclick` that focuses the open app or opens `url`.
- Remove subscriptions the push service rejects as expired (410), so they don't build up.
- iPhones get push only on iOS 16.4+ and only when the app is installed, so the switch explains that when it's missing.

## Out of scope

- **Adding transactions offline.** It needs the data stored on the device and a sync queue that sorts out conflicts. A big job, and it would break the "no user data on the device" rule. Revisit if users need it.
- **A mobile or desktop app, or an app store listing.** Kosh is a web app only, installed from the browser.

## How to check

- Chrome DevTools → Application: Manifest shows no errors and all icons; Service workers shows `sw.js` active; Cache storage holds only `offline.html`, the logo and `/build/assets/*`. No HTML or JSON from the app.
- DevTools → Network → Offline, then reload: the offline page shows. Click a link inside the app while offline: the toast shows, not the error dialog.
- Real phones, over HTTPS (service workers need HTTPS everywhere except `localhost`, so test against staging or a tunnel):
    - Android Chrome: install from the More page, check the icon isn't cropped, the shortcuts work, and the app opens without browser bars.
    - iPhone Safari: follow the Add to Home Screen sheet, then check the label, icon, status bar, safe areas and that login stays across restarts.
- Deploy a change and check the installed app shows it on the next launch, without reinstalling.
