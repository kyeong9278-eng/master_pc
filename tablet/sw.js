// 센터 태블릿 「마스터 안내」 화면 저장 (tablet/ 폴더 안에서만 일함 → PC 화면·기사 화면에는 영향 없음)
//  - 처음 열 때 화면·사진을 모두 받아 두고, 다음부터는 태블릿에 저장된 것을 바로 띄움 (뒤에서 새 판을 받아 둠)
//  - 서버(script.google.com) 호출은 건드리지 않음
//  - 화면을 바꾸면 아래 V 글자를 바꿔야 태블릿이 새 판으로 갈아탐
var V = 'mat-2026-12-15a';
var PRE = ['./', './index.html', './manifest.json', './img/logo.png', './img/field.jpg', './img/coach-moon.jpg', './img/coach-cha.jpg',
  './img/p1.jpg', './img/p2.jpg', './img/p3.jpg', './img/p4.jpg', '../icons/icon-32.png', '../icons/icon-180.png', '../icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(PRE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('mat-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  var mine = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!mine && !font) return;   // 서버 호출 등은 그대로 인터넷으로
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(r, { ignoreSearch: mine }).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(function () { })); return hit; }
      return net.catch(function () { return r.mode === 'navigate' ? c.match('./index.html') : Response.error(); });
    });
  }));
});
