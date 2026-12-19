/*
 * Three Thirteen — the way back out of the offline version. NOT IN USE.
 *
 * Putting back an older page is not enough: phones open their stored copy, and
 * an older page never asks for updates. To back out, publish this file under
 * the name sw.js together with the older page. The browser checks sw.js by
 * itself at each opening. Finding this one, it deletes the stored copy and
 * removes itself, and the next opening comes from the network again.
 *
 * Saved games are not touched: they are in localStorage, not in this copy.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", ev => ev.waitUntil(
  caches.delete("three-thirteen-app").then(() => self.registration.unregister())));
