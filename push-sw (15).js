/* TON PHONE Duka: taarifa za bidhaa juu ya simu + ulinzi wa 404.
   Akiba kwanza (kasi); toleo jipya linashushwa nyuma. Data za database hazihifadhiwi hapa. */
var CACHE = "ton-duka-21";
var KEEP = /\/(duka\.html|duka\.webmanifest|hitilafu\.js|tafsiri\.js|simu255\.js|piga\.js|tangazo\.mp3|muziki\.mp3|icon-192\.png|icon-512\.png)$/;
function keyOf(u) { var x = new URL(u); return x.origin + x.pathname.replace(/\/duka\/?$/, "/duka.html"); }
function saved(key, other) { return caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (old) { return old || other; }); }
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(["duka.html", "hitilafu.js", "tafsiri.js", "simu255.js", "piga.js", "icon-192.png"].map(function (f) { return c.add(f).catch(function () {}); })); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
/* akiba kwanza: app inafunguka papo hapo; toleo jipya linashushwa nyuma na app inaambiwa */
function haraka(e, url, key) {
  return caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (old) {
      var net = fetch(url, { cache: "no-cache" }).then(function (res) {
        if (res.status !== 200) return old && res.status >= 400 ? old : res;
        var a = old && old.headers.get("etag"), b = res.headers.get("etag"), jipya = !!(a && b && a.replace("W/", "") !== b.replace("W/", ""));
        return c.put(key, res.clone()).catch(function () {}).then(function () {
          if (jipya) setTimeout(function () { self.clients.matchAll({ type: "window" }).then(function (l) { l.forEach(function (w) { w.postMessage("toleo"); }); }); }, 4000);
          return res;
        });
      });
      if (!old) return net;
      e.waitUntil(net.then(function () { return new Promise(function (ok) { setTimeout(ok, 4500); }); }, function () {}));
      return old;
    });
  });
}
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  var key = keyOf(r.url);
  if (!KEEP.test(key)) return;
  e.respondWith(haraka(e, r.url, key));
});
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
    body: d.body || "Kuna bidhaa mpya. Gusa uone.",
    icon: "icon-192.png", tag: d.tag || "ton-bidhaa", renotify: true, vibrate: d.tag === "ton-simu-inaita" ? [1000, 300, 1000, 300, 1000, 300, 1000] : [200, 100, 200], requireInteraction: d.tag === "ton-simu-inaita"
  })]));
});
self.addEventListener("notificationclick", function (e) {
  var alika = String(e.notification.title).indexOf("🎁") === 0;
  if (e.notification.tag === "ton-chat") {
    e.notification.close();
    e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) if (/\/duka(\.html)?([?#]|$)/.test(list[i].url)) { list[i].postMessage("chat"); return list[i].focus(); }
      return self.clients.openWindow(new URL("duka.html?app=1&chat=1", self.location.href).href);
    }));
    return;
  }
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (/\/duka(\.html)?([?#]|$)/.test(list[i].url)) { if (alika) list[i].postMessage("alika"); return list[i].focus(); }
    return self.clients.openWindow(new URL("duka.html?app=1" + (alika ? "&alika=1" : ""), self.location.href).href);
  }));
});
