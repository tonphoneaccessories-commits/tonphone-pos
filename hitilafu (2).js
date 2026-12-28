/* TON PHONE: hitilafu HAZIFICHWI. Zinaandikwa kwenye kifaa, zinatumwa HQ, na mtumishi anaona onyo. */
(function () {
  var URL_ = "https://wsmlqijofwmpojdujsyy.supabase.co/rest/v1/rpc/log_error";
  var KEY = "sb_publishable_z4es7uxHUzaI7EHM6112hg_eTCUrRKq";
  var FUTWA = "ton_hitilafu_futwa", MEM = "ton_hitilafu_v1", seen = {}, sent = 0;
  var mteja = /duka\.html|mkataba\.html/.test(location.pathname);
  function list() { try { return JSON.parse(localStorage.getItem(MEM) || "[]"); } catch (e) { return []; } }
  function keep(a) { try { localStorage.setItem(MEM, JSON.stringify(a.slice(-30))); } catch (e) {} }
  function send(x) {
    return fetch(URL_, { method: "POST", keepalive: true, headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p: x }) })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); });
  }
  /* zilizotokea bila mtandao zinatumwa mtandao ukirudi */
  function flush() {
    list().filter(function (x) { return !x.ok; }).slice(-5).forEach(function (x) {
      send(x).then(function () { keep(list().map(function (y) { if (y.id === x.id) y.ok = 1; return y; })); }).catch(function () {});
    });
  }
  function show(x) {
    if (mteja || !document.body) return;
    var el = document.getElementById("tonHitilafu");
    if (!el) {
      el = document.createElement("button");
      el.type = "button"; el.id = "tonHitilafu";
      el.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:1000001;padding:10px 12px;border:0;border-radius:12px;background:#7f1d1d;color:#fff;font-size:12px;text-align:left;";
      el.onclick = function () { el.remove(); window.tonHitilafuOrodha(); };
      document.body.appendChild(el);
    }
    el.textContent = "⚠️ Hitilafu: " + x.msg + " (" + x.src + ":" + x.line + "). Gusa kuona zote.";
  }
  function record(msg, src, line, onyesha) {
    msg = String(msg || "").slice(0, 250);
    if (!msg || msg === "Script error." || msg === "Error: Rejected" || /ResizeObserver|Failed to fetch|NetworkError|Load failed|AbortError|aborted/i.test(msg)) return;
    src = String(src || "").split("?")[0].split("/").pop().slice(0, 60) || "-";
    var k = msg + "|" + src + "|" + line;
    if (seen[k] || sent >= 10) return;
    seen[k] = 1; sent++;
    var x = { id: Date.now() + "-" + sent, at: new Date().toISOString(), msg: msg, src: src, line: Number(line) || 0,
      app: location.pathname.split("/").pop().replace(".html", "") || "index", role: window.TON_HQ ? "hq" : (window.TON_ROLE || ""), ua: navigator.userAgent.slice(0, 160) };
    var a = list(); a.push(x); keep(a);
    if (onyesha !== false) show(x);
    flush();
  }
  window.tonHitilafu = function (err, wapi) {
    var m = String((err && err.stack) || "").match(/([\w.-]+\.(?:html|js))[^\n:]*:(\d+)/);
    record(((err && err.name) ? err.name + ": " : "") + ((err && err.message) || err), m ? m[1] : wapi, m ? m[2] : 0);
  };
  /* orodha ya hitilafu za kifaa hiki */
  window.tonHitilafuOrodha = function (seva) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:1000002;background:#fff;color:#111;overflow:auto;padding:12px;font-size:12px;";
    var b = document.createElement("button"); b.type = "button"; b.textContent = "✕ Funga";
    b.style.cssText = "padding:10px 14px;margin-bottom:8px;"; b.onclick = function () { d.remove(); }; d.appendChild(b);
    var tangu = ""; try { tangu = localStorage.getItem(FUTWA) || ""; } catch (e) {}
    var a = (seva || list().reverse()).filter(function (x) { return !x.at || (x.msg !== "Error: Rejected" && (!tangu || new Date(x.at) > new Date(tangu))); });
    if (a.some(function (x) { return x.at; })) {
      var f = document.createElement("button"); f.type = "button"; f.textContent = "🗑️ Futa hitilafu zote";
      f.style.cssText = "padding:10px 14px;margin:0 0 8px 8px;background:#b91c1c;color:#fff;border:0;border-radius:8px;font-weight:700;";
      f.onclick = function () {
        try { localStorage.setItem(FUTWA, new Date().toISOString()); } catch (e) {}
        keep([]); seen = {}; d.remove(); window.tonHitilafuOrodha([{ msg: "✅ Hitilafu zimefutwa." }]);
        var o = document.getElementById("tonHitilafu"); if (o) o.remove();
      };
      d.appendChild(f);
    }
    (a.length ? a : [{ msg: "Hakuna hitilafu mpya." }]).forEach(function (x) {
      var p = document.createElement("p"); p.style.cssText = "border-bottom:1px solid #ddd;padding:6px 0;margin:0;word-break:break-word;";
      p.textContent = (x.at ? new Date(x.at).toLocaleString() + " • " + (x.role || x.app) + " • " + x.src + ":" + x.line + " — " : "") + x.msg;
      d.appendChild(p);
    });
    document.body.appendChild(d);
  };
  /* majibu mabaya ya seva yanarekodiwa hata kama code imeyameza */
  if (window.fetch) {
    var f = window.fetch;
    window.fetch = function (u, o) {
      var p = f.apply(this, arguments);
      var url = String((u && u.url) || u).split("?")[0];
      if (url.indexOf("supabase.co") > -1 && !/log_error|\/auth\/v1\/|\/rest\/v1\/$/.test(url)) p.then(function (r) {
        if (!r || r.status < 400) return;
        r.clone().json().catch(function () { return {}; }).then(function (j) {
          if (j && j.code === "P0001") return; /* ujumbe wa kawaida wa biashara */
          record("Seva " + r.status + ": " + ((j && (j.message || j.error)) || ""), url.split("/").pop(), 0);
        });
      }, function () {});
      return p;
    };
  }
  window.addEventListener("error", function (e) { if (e && e.message) record(e.message, e.filename, e.lineno); });
  window.addEventListener("unhandledrejection", function (e) {
    var r = e && e.reason;
    record("ombi: " + ((r && r.message) || r), "promise", 0);
  });
  window.addEventListener("online", flush);
  setTimeout(flush, 4000);
})();
