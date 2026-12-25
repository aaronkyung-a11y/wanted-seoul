/* 현상수배 서울 — 서비스 워커. 게임 파일을 전부 받아 두어 인터넷이 없어도 열린다(같이 하기만 인터넷이 필요하다).
   MAN 은 build_pwa.py 가 채운다(경로: 내용의 지문). 지문이 바뀐 파일만 새로 받는다. */
var VER = '0.7.0', MAN = {"index.html": "88c88c1f30", "manifest.webmanifest": "c2723fe879", "lib/three.min.js": "7a7802bf4f", "fonts/body.woff2": "15ac02bf54", "fonts/bold.woff2": "e57e18734a", "fonts/head.woff2": "06a34ef882", "icons/icon-180.png": "d4e1ff545e", "icons/icon-192.png": "d7b3cc5f59", "icons/icon-512.png": "a879babe97"}, NAME = 'wanted-seoul';
var key = function (p) { return new URL(p, registration.scope).href + '?h=' + MAN[p]; };
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) {
    return Promise.all(Object.keys(MAN).map(function (p) { return c.match(key(p)).then(function (r) { return r || fetch(new URL(p, registration.scope).href, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return c.put(key(p), r); }); }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) { var ok = Object.keys(MAN).map(key); return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return ok.indexOf(k.url) < 0 ? c.delete(k) : 0; })); }); }).then(function () { return self.clients.claim(); }));
});
var kept = function (p) { return caches.open(NAME).then(function (c) { return c.match(key(p)); }); };
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), s = registration.scope; if (e.request.method !== 'GET' || u.href.indexOf(s) !== 0) return; var p = u.origin + u.pathname; p = p.slice(s.length);
  // 화면은 새 판을 먼저 찾고, 3초 안에 안 오면 받아 둔 것을 연다
  if (e.request.mode === 'navigate' && (p === '' || p === 'index.html')) {
    e.respondWith(new Promise(function (ok) { var done = 0, t = setTimeout(function () { kept('index.html').then(function (r) { if (r && !done) { done = 1; ok(r); } }); }, 3000); fetch(u.origin + u.pathname, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; clearTimeout(t); if (!done) { done = 1; ok(r); } }).catch(function () { clearTimeout(t); if (done) return; kept('index.html').then(function (r) { done = 1; ok(r || Response.error()); }); }); })); return;
  }
  if (MAN[p]) e.respondWith(kept(p).then(function (r) { return r || fetch(e.request); }));
});
