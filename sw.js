/* TON PHONE: ulinzi wa 404 kwa app ya timu na fomu ya usajili.
   Mtandao kwanza; nakala ya akiba inatumika tu faili likikosekana au mtandao ukikatika. Data za database hazihifadhiwi. */
var CACHE = "ton-timu-10";
var KEEP = /\/(index\.html|hq\.html|wakala\.html|muuzaji\.html|msambazaji\.html|admin\.html|app\.js|tafsiri\.js|simu255\.js|skana\.js|hitilafu\.js|mkataba\.html|icon-192\.png|icon-512\.png)$/;
/* maktaba za nje: bila hizi app haifunguki vizuri bila mtandao */
var LIBS = ["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", "https://unpkg.com/html5-qrcode"];
function keyOf(u) { var x = new URL(u); return x.origin + x.pathname.replace(/\/$/, "/index.html"); }
function saved(key, other) { return caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (old) { return old || other; }); }
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(["index.html", "hq.html", "wakala.html", "app.js", "tafsiri.js", "simu255.js", "skana.js", "hitilafu.js", "mkataba.html", "icon-192.png"].map(function (f) { return c.add(f).catch(function () {}); }).concat(LIBS.map(function (u) { return fetch(u, { mode: "no-cors" }).then(function (r) { return c.put(u, r); }).catch(function () {}); }))); }));
});
/* nakala za zamani zinafutwa, ili kurasa za zamani zisirudi tena */
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("ton-timu-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method === "GET" && LIBS.indexOf(r.url) !== -1) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(r.url).then(function (old) {
        var net = fetch(r).then(function (res) { if (res.ok || res.type === "opaque") c.put(r.url, res.clone()); return res; });
        if (old) { e.waitUntil(net.catch(function () {})); return old; }
        return net;
      });
    }));
    return;
  }
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  var key = keyOf(r.url);
  if (!KEEP.test(key)) return;
  var live = fetch(r.url, { cache: "no-cache" }).then(function (res) {
    if (res.status === 200) {
      var copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(key, copy); }).catch(function () {}));
      return res;
    }
    return res.status >= 400 ? saved(key, res) : res;
  }, function () { return saved(key, Response.error()); });
  /* bila bando mtandao unaweza kukaa kimya: baada ya sekunde 5 tumia nakala ya akiba */
  e.respondWith(Promise.race([live, new Promise(function (ok) {
    setTimeout(function () { saved(key, null).then(function (old) { ok(old || live); }); }, 5000);
  })]));
});
/* arifa za ujumbe wa wateja (HQ na msambazaji) hata app ikiwa imefungwa */
/* ✓✓ bila kufungua app: arifa ikifika kwenye simu, mwambie mtumaji */
function imefika(a) {
  if (!a || !a.k) return Promise.resolve();
  var key = "sb_publishable_z4es7uxHUzaI7EHM6112hg_eTCUrRKq";
  return fetch("https://wsmlqijofwmpojdujsyy.supabase.co/rest/v1/rpc/chat_imefika", { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: a.id, p_key: a.k }) }).catch(function () {});
}
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(Promise.all([imefika(d.ack), self.registration.showNotification(d.title || "TON PHONE", {
    body: d.body || "Una ujumbe mpya.", icon: "icon-192.png", tag: d.tag || "ton-chat", renotify: true, vibrate: [200, 100, 200]
  })]));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (!/\/duka/.test(list[i].url)) return list[i].focus();
    return self.clients.openWindow(new URL("index.html", self.location.href).href);
  }));
});
