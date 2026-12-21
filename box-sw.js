// 세무ONE 거래처 휴대폰 화면 — 앱으로 설치되게 하는 도우미. 화면 파일만 저장하고, 우편함 주고받기(바깥 주소·POST)는 건드리지 않음
var C = 'semubox-2', FILES = ['box.html', 'box.js', 'box-app.js', 'boxcrypt.js', 'consent.js', 'box.webmanifest', 'box-192.png', 'box-512.png', 'box-180.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).catch(function () { }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(C).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return caches.match(r, { ignoreSearch: true }); }));
});
