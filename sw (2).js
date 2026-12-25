/* TON PHONE: ulinzi wa 404 kwa app ya timu na fomu ya usajili.
   Mtandao kwanza; nakala ya akiba inatumika tu faili likikosekana au mtandao ukikatika. Data za database hazihifadhiwi. */
var CACHE = "ton-timu-3";
var KEEP = /\/(index\.html|hq\.html|wakala\.html|muuzaji\.html|msambazaji\.html|admin\.html|app\.js|mkataba\.html|icon-192\.png|icon-512\.png)$/;
function keyOf(u) { var x = new URL(u); return x.origin + x.pathname.replace(/\/$/, "/index.html"); }
function saved(key, other) { return caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (old) { return old || other; }); }
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(["index.html", "hq.html", "mkataba.html", "icon-192.png"].map(function (f) { return c.add(f).catch(function () {}); })); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  var key = keyOf(r.url);
  if (!KEEP.test(key)) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.status === 200) {
      var copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () {}));
      return res;
    }
    return res.status >= 400 ? saved(key, res) : res;
  }, function () { return saved(key, Response.error()); }));
});
