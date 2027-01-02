/* TON PHONE: simu za ndani ya mfumo (sauti na video). Seva: public.simu */
(function () {
  if (window.TonPiga) return;
  var cfg = null, ready = "", panel = null, missed = [], unseen = 0, turns = 0, told = "", call = null, checking = false;
  var ICE = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];

  /* seva ya kupitisha sauti (TURN): inawekwa na HQ, inatolewa kwa aliyeingia tu */
  var turnYa = "";
  function turnVuta() {
    return rpc("turn").then(function (r) { if (r.ice && r.ice.length) ICE = ICE.slice(0, 1).concat(r.ice); }).catch(function () {});
  }
  function turnTayari() {
    if (ICE.length > 1) return Promise.resolve();
    return Promise.race([turnVuta(), new Promise(function (ok) { setTimeout(ok, 2500); })]);
  }
  /* kubandika "Show ICE Servers Array" kutoka Metered (au maandishi yenye urls, username, credential) */
  function turnSoma(t, neno) {
    var out = [], user = (/username["']?\s*:\s*["']([^"']+)["']/.exec(t) || [])[1], pass = (/credential["']?\s*:\s*["']([^"']+)["']/.exec(t) || [])[1];
    if (neno) pass = neno;
    if (/[<>]/.test(pass || "")) pass = "";   /* "<PASSWORD>" siyo password halisi */
    (String(t).match(/turns?:[A-Za-z0-9.\-]+(:\d+)?(\?transport=(tcp|udp))?/g) || []).forEach(function (u) {
      if (user && pass && !out.some(function (o) { return o.urls === u; })) out.push({ urls: u, username: user, credential: pass });
    });
    return out.slice(0, 12);
  }
  function turnSkrini() {
    var box = giza("Seva ya simu");
    box.appendChild(el("div", "margin:12px 0;font-size:13px;line-height:1.5;color:#cbd5e1", "1. Kutoka Metered gusa COPY SNIPPET, ubandike kwenye kisanduku kikubwa. 2. Nakili PASSWORD, ubandike kwenye kisanduku kidogo. 3. Gusa Hifadhi."));
    var hali = el("div", "font-size:13px;font-weight:900;margin-bottom:8px;color:#93a4c7", "Subiri..."); box.appendChild(hali);
    var ta = el("textarea", "flex:1;min-height:140px;width:100%;box-sizing:border-box;padding:12px;border:1px solid rgba(255,255,255,.14);border-radius:14px;background:rgba(255,255,255,.08);color:#fff;font-size:12px");
    ta.setAttribute("autocomplete", "off"); ta.spellcheck = false; ta.placeholder = "Bandika SNIPPET hapa"; box.appendChild(ta);
    var neno = el("input", "flex:none;width:100%;box-sizing:border-box;margin-top:8px;padding:12px;border:1px solid #f59e0b;border-radius:14px;background:rgba(255,255,255,.08);color:#fff;font-size:14px");
    neno.type = "password"; neno.placeholder = "Bandika PASSWORD hapa"; neno.setAttribute("autocomplete", "new-password"); box.appendChild(neno);
    box.appendChild(btn("💾 Hifadhi", "#15803d", function () {
      var ice = turnSoma(ta.value, neno.value.trim());
      if (!ice.length) { say(neno.value.trim() ? "Snippet haijakamilika. Gusa COPY SNIPPET tena." : "Weka PASSWORD kwenye kisanduku kidogo."); return; }
      rpc("turn_weka", null, { ice: ice }).then(function () { ta.value = ""; neno.value = ""; hali.textContent = "✅ Seva ya simu imewekwa."; turnVuta(); }).catch(function (e) { say(e.message || "Imeshindikana."); });
    }));
    box.appendChild(btn("← Rudi", "#64748b", function () { rekodi(); }));
    rpc("turn").then(function (r) { hali.textContent = r.ice && r.ice.length ? "✅ Seva ya simu imewekwa." : "❌ Bado haijawekwa."; }).catch(function () { hali.textContent = ""; });
  }
  /* mziki wa kusubiri: HQ anaweza kupakia wake; asipopakia, unatumika muziki.mp3 */
  var muzikiWangu = "";
  function muzikiVuta() {
    var z = {}; try { z = JSON.parse(localStorage.getItem("ton_muziki") || "{}"); } catch (e) {}
    if (z.data) muzikiWangu = "data:" + z.mime + ";base64," + z.data;
    rpc("muziki", null, { ver: String(z.ver || "") }).then(function (r) {
      if (r.ver === z.ver && !r.data) return;
      muzikiWangu = r.data ? "data:" + r.mime + ";base64," + r.data : "";
      try { if (r.data) localStorage.setItem("ton_muziki", JSON.stringify({ ver: r.ver, mime: r.mime, data: r.data })); else localStorage.removeItem("ton_muziki"); } catch (e) {}
    }).catch(function () {});
  }
  /* HQ akumbushwe mara moja kwa siku mpaka seva ya simu iwekwe */
  function turnKumbusha() {
    var siku = leo();
    try { if (localStorage.getItem("ton_turn_kumbusho") === siku) return; } catch (e) {}
    setTimeout(function () {
      rpc("turn").then(function (r) {
        if ((r.ice && r.ice.length) || !ni_hq() || call || panel || document.hidden || document.getElementById("sk")) return;
        try { localStorage.setItem("ton_turn_kumbusho", siku); } catch (e) {}
        var box = sheet("📶 Seva ya simu haijawekwa");
        box.appendChild(el("div", "margin:10px 0;text-align:center;font:700 14px/1.5 Arial,sans-serif", "Bila hiyo, baadhi ya simu zinakatika kwenye mtandao wa simu."));
        box.appendChild(btn("Weka sasa", "#15803d", turnSkrini));
        box.appendChild(btn("Kumbusha kesho", "#64748b", closePanel));
      }).catch(function () {});
    }, 25000);
  }
  function muzikiSkrini() {
    var box = giza("Mziki wa kusubiri"), data = "", mime = "";
    box.appendChild(el("div", "margin:12px 0;font-size:13px;line-height:1.5;color:#cbd5e1", "Mteja akipiga, atausikia mziki huu. Chagua faili ya sauti (isizidi MB 2) ambayo una ruhusa ya kuitumia."));
    var hali = el("div", "font-size:13px;font-weight:900;margin-bottom:8px;color:#93a4c7", "Subiri..."); box.appendChild(hali);
    var f = el("input", "width:100%;color:#fff;font-size:13px;margin:6px 0"); f.type = "file"; f.accept = "audio/*"; box.appendChild(f);
    var au = el("audio", "display:none;width:100%;margin:10px 0"); au.controls = true; box.appendChild(au);
    function onyesha(src) { au.src = src; au.style.display = "block"; }
    var hifadhi = btn("💾 Tumia wimbo huu", "#15803d", function () {
      if (!data) { say("Chagua wimbo kwanza."); return; }
      hifadhi.disabled = true; hifadhi.textContent = "Inapakia...";
      rpc("muziki_weka", null, { data: data, mime: mime }).then(function () { muzikiVuta(); hali.textContent = "✅ Wimbo wako ndio unatumika."; hifadhi.textContent = "💾 Tumia wimbo huu"; hifadhi.disabled = false; })
        .catch(function (e) { hifadhi.textContent = "💾 Tumia wimbo huu"; hifadhi.disabled = false; say(e.message || "Imeshindikana."); });
    });
    f.onchange = function () {
      var x = f.files && f.files[0]; data = "";
      if (!x) return;
      if (!/^audio\//.test(x.type)) { say("Hiyo siyo faili ya sauti."); f.value = ""; return; }
      if (x.size > 2000000) { say("Wimbo ni mkubwa. Uwe chini ya MB 2 (kama sekunde 60)."); f.value = ""; return; }
      var r = new FileReader();
      r.onload = function () { data = String(r.result).split(",")[1] || ""; mime = x.type; onyesha(r.result); };
      r.readAsDataURL(x);
    };
    box.appendChild(hifadhi);
    box.appendChild(btn("↩️ Rudisha mziki wa Ton Phone", "#475569", function () {
      rpc("muziki_weka", null, { data: "", mime: "" }).then(function () { muzikiVuta(); data = ""; f.value = ""; hali.textContent = "🎵 Mziki wa Ton Phone unatumika."; onyesha("muziki.mp3"); }).catch(function (e) { say(e.message || "Imeshindikana."); });
    }));
    box.appendChild(btn("← Rudi", "#64748b", function () { rekodi(); }));
    rpc("muziki").then(function (r) { hali.textContent = r.data ? "✅ Wimbo wako ndio unatumika." : "🎵 Mziki wa Ton Phone unatumika."; if (!data) onyesha(r.data ? "data:" + r.mime + ";base64," + r.data : "muziki.mp3"); }).catch(function () { hali.textContent = ""; });
  }
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  function btn(text, color, fn) {
    var b = el("button", "display:block;width:100%;margin:8px 0 0;padding:14px;border:0;border-radius:12px;font:900 16px Arial,sans-serif;color:#fff;background:" + color, text);
    b.type = "button"; b.onclick = fn; return b;
  }
  function who() { try { var w = cfg && cfg.who(); return w && w.role ? w : null; } catch (e) { return null; } }
  function rpc(action, id, data) {
    var w = who();
    if (!w) return Promise.reject(new Error("Ingia tena."));
    return cfg.rpc({ p_role: w.role, p_token: w.token || "", p_action: action, p_id: id || null, p_data: data || {} })
      .then(function (r) { if (r && r.error) throw new Error(r.error); return r || {}; });
  }
  function say(t) {
    var n = el("div", "position:fixed;left:16px;right:16px;top:12px;z-index:2147483647;background:#0f172a;color:#fff;padding:12px;border-radius:12px;text-align:center;font:700 14px Arial,sans-serif", t);
    document.body.appendChild(n); setTimeout(function () { n.remove(); }, 4500);
  }

  /* ---------- orodha ya kuchagua ---------- */
  function closePanel() { if (panel) { panel.remove(); panel = null; } if (window.TonPiga && ready) setTimeout(function () { fabPaint(!!ready); }, 60); }
  function sheet(title) {
    closePanel();
    panel = el("div", "position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483600;background:rgba(2,6,23,.6);display:flex;align-items:flex-end;justify-content:center");
    var box = el("div", "background:#fff;color:#0f172a;width:100%;max-width:520px;max-height:80vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px");
    box.appendChild(el("b", "display:block;font:900 18px Arial,sans-serif;text-align:center", title));
    panel.appendChild(box);
    panel.onclick = function (ev) { if (ev.target === panel) closePanel(); };
    document.body.appendChild(panel);
    return box;
  }
  /* ---------- orodha ya wafanyakazi (kisasa) ---------- */
  function mfanyakazi() { var w = who(); return !!w && w.role === "t"; }
  var RANGI = ["#2563eb", "#7c3aed", "#0d9488", "#db2777", "#ea580c", "#4f46e5", "#0891b2", "#16a34a"];
  function avatar(name, size) {
    var parts = String(name || "?").trim().split(/\s+/), n = 0, i;
    for (i = 0; i < String(name).length; i++) n += String(name).charCodeAt(i);
    var c = RANGI[n % RANGI.length];
    return el("div", "flex:none;width:" + size + "px;height:" + size + "px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:900 " + Math.round(size * .34) + "px Arial,sans-serif;background:linear-gradient(135deg," + c + "," + c + "aa);box-shadow:0 6px 16px " + c + "55",
      ((parts[0] || "?").charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : "")).toUpperCase());
  }
  function giza(title) {
    var box = sheet("");
    box.textContent = "";
    box.style.cssText = "background:linear-gradient(165deg,#0b1224,#16213f);color:#fff;width:100%;max-width:520px;height:86vh;display:flex;flex-direction:column;border-radius:26px 26px 0 0;padding:10px 16px 16px;box-sizing:border-box;box-shadow:0 -18px 50px rgba(0,0,0,.45);font-family:Arial,sans-serif";
    box.appendChild(el("div", "width:44px;height:5px;border-radius:5px;background:rgba(255,255,255,.22);margin:0 auto 12px;flex:none"));
    var juu = el("div", "display:flex;align-items:center;justify-content:space-between;flex:none");
    juu.appendChild(el("b", "font-size:21px;letter-spacing:.2px", title));
    var x = el("button", "width:36px;height:36px;margin:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:18px", "✕");
    x.type = "button"; x.setAttribute("aria-label", "Funga"); x.onclick = closePanel; juu.appendChild(x); box.appendChild(juu);
    return box;
  }
  function kadi(p) {
    var box = giza("");
    var kati = el("div", "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center");
    kati.appendChild(avatar(p.name, 112));
    kati.appendChild(el("div", "font-size:22px;font-weight:900;margin-top:16px", p.name || "-"));
    kati.appendChild(el("div", "font-size:13px;color:#93a4c7;margin-top:4px", p.cheo || ""));
    var mbili = el("div", "display:flex;gap:44px;margin-top:34px");
    [["📞", "Simu", "linear-gradient(135deg,#22c55e,#15803d)", false], ["🎥", "Video", "linear-gradient(135deg,#38bdf8,#2563eb)", true]].forEach(function (k) {
      var w = el("div", "display:flex;flex-direction:column;align-items:center;gap:8px");
      var b = el("button", "width:74px;height:74px;margin:0;padding:0;border:0;border-radius:50%;font-size:30px;background:" + k[2] + ";box-shadow:0 10px 24px rgba(0,0,0,.35)", k[0]);
      b.type = "button"; b.setAttribute("aria-label", k[1]); b.onclick = function () { start(p.to, p.name, k[3]); };
      w.appendChild(b); w.appendChild(el("span", "font-size:13px;font-weight:800", k[1])); mbili.appendChild(w);
    });
    kati.appendChild(mbili); box.appendChild(kati);
    var rudi = el("button", "margin:0;padding:13px;border:0;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;font:900 15px Arial,sans-serif", "← Rudi kwenye majina");
    rudi.type = "button"; rudi.onclick = wafanyakazi; box.appendChild(rudi);
  }
  function wafanyakazi() {
    var box = giza("Wafanyakazi"), list = [], cheo = "", q = "";
    var tafuta = el("input", "flex:none;width:100%;box-sizing:border-box;margin:12px 0 0;padding:13px 16px;border:1px solid rgba(255,255,255,.14);border-radius:14px;background:rgba(255,255,255,.08);color:#fff;font-size:15px;outline:none");
    tafuta.placeholder = "🔎 Tafuta jina...";
    var chips = el("div", "flex:none;display:flex;gap:8px;overflow-x:auto;padding:10px 0 4px");
    var wrap = el("div", "flex:1;overflow-y:auto;padding-top:4px", "Subiri...");
    var kosaBox = el("div", "flex:none");
    box.appendChild(kosaBox); box.appendChild(tafuta); box.appendChild(chips); box.appendChild(wrap);
    function draw() {
      wrap.textContent = "";
      list.filter(function (p) { return (!cheo || p.cheo === cheo) && (!q || String(p.name + " " + p.cheo).toLowerCase().indexOf(q) >= 0); }).forEach(function (p) {
        var b = el("button", "display:flex;align-items:center;gap:13px;width:100%;margin:0 0 8px;padding:11px 12px;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:rgba(255,255,255,.06);color:#fff;text-align:left;box-shadow:none");
        b.type = "button"; b.onclick = function () { kadi(p); };
        b.appendChild(avatar(p.name, 46));
        var t = el("span", "flex:1;min-width:0;display:block");
        t.appendChild(el("span", "display:block;font:900 15px Arial,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis", p.name || "-"));
        t.appendChild(el("span", "display:block;font:700 12px Arial,sans-serif;color:#93a4c7;margin-top:2px", p.cheo || ""));
        b.appendChild(t); b.appendChild(el("span", "font-size:22px;color:#64748b", "›")); wrap.appendChild(b);
      });
      if (!wrap.firstChild) wrap.appendChild(el("div", "text-align:center;padding:24px;color:#93a4c7", "Hakuna jina."));
    }
    function chipsDraw() {
      chips.textContent = "";
      [""].concat(list.map(function (p) { return p.cheo; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; })).forEach(function (c) {
        var b = el("button", "flex:none;width:auto;margin:0;padding:8px 14px;border:0;border-radius:20px;font:800 12.5px Arial,sans-serif;white-space:nowrap;" + (cheo === c ? "background:#f59e0b;color:#0b1224" : "background:rgba(255,255,255,.1);color:#fff"), c || "Wote");
        b.type = "button"; b.onclick = function () { cheo = c; chipsDraw(); draw(); }; chips.appendChild(b);
      });
    }
    tafuta.oninput = function () { q = tafuta.value.trim().toLowerCase(); draw(); };
    var kundi = ni_hq() ? "t" : null;
    if (ya(kundi).length) { var m = el("div", "max-height:110px;overflow:auto;background:#fff;color:#0f172a;border-radius:14px;margin-top:10px;padding:0 8px 8px"); if (kundi) m.setAttribute("data-piga-list", kundi); kosaBox.appendChild(m); fillMissed(m); seen(kundi); }
    rpc("nani").then(function (r) { list = r.list || []; chipsDraw(); draw(); }).catch(function (e) { wrap.textContent = e.message || "Imeshindikana."; });
  }
  /* wafanyakazi: arifa ya simu inayoingia hata app ikiwa imefungwa */
  function arifaSajili() {
    var reg;
    return navigator.serviceWorker.register("sw.js", { scope: "./" }).then(function () { return navigator.serviceWorker.ready; })
      .then(function (r) { reg = r; return rpc("arifa"); })
      .then(function (r) {
        var t = atob(String(r.key).replace(/-/g, "+").replace(/_/g, "/")), k = new Uint8Array(t.length);
        for (var i = 0; i < t.length; i++) k[i] = t.charCodeAt(i);
        return reg.pushManager.getSubscription().then(function (x) { return x || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); });
      })
      .then(function (x) { var j = x.toJSON(); return rpc("arifa", null, { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }); });
  }
  function arifaSimu() {
    if (!("serviceWorker" in navigator) || !window.PushManager || !window.Notification) return;
    if (Notification.permission === "granted") { arifaSajili().catch(function () {}); return; }
    if (Notification.permission === "denied") return;
    setTimeout(function () {
      var w = who();
      if (!w || w.role !== "t" || call || panel || document.hidden || document.getElementById("sk")) return;
      var box = sheet("🔔 Washa arifa za simu");
      box.appendChild(el("div", "margin:10px 0;text-align:center;font:700 14px/1.5 Arial,sans-serif", "Ukipigiwa, simu yako itakuarifu hata ukiwa nje ya app."));
      box.appendChild(btn("Washa sasa", "#15803d", function () {
        closePanel();
        Promise.resolve(Notification.requestPermission()).then(function (p) {
          if (p !== "granted") throw new Error("Ruhusu arifa kwenye mipangilio ya simu.");
          return arifaSajili();
        }).then(function () { say("✅ Arifa za simu zimewashwa."); }).catch(function (e) { say((e && e.message) || "Haikufanikiwa. Jaribu tena."); });
      }));
      box.appendChild(btn("Baadaye", "#64748b", closePanel));
    }, 4000);
  }
  /* ---------- HQ: waliopigiana kila siku ---------- */
  function ni_hq() { var w = who(); return !!w && w.role === "h"; }
  function leo() { return new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10); }
  function muda(s) { return s >= 60 ? "dk " + Math.floor(s / 60) + " sek " + (s % 60) : "sek " + s; }
  function rekodi(siku) {
    siku = siku || leo();
    var box = giza("Waliopigiana");
    var tar = el("input", "flex:none;width:100%;box-sizing:border-box;margin:12px 0 0;padding:12px 16px;border:1px solid rgba(255,255,255,.14);border-radius:14px;background:rgba(255,255,255,.08);color:#fff;font-size:15px;color-scheme:dark");
    tar.type = "date"; tar.value = siku; tar.max = leo(); tar.onchange = function () { rekodi(tar.value); };
    var juu = el("div", "flex:none;display:flex;gap:8px;margin-top:10px");
    var wrap = el("div", "flex:1;overflow-y:auto;padding-top:10px", "Subiri...");
    var piga = el("button", "flex:none;margin:8px 0 0;padding:13px;border:0;border-radius:14px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font:900 15px Arial,sans-serif", "📞 Piga simu");
    piga.type = "button"; piga.onclick = function () { pigaMenu(); };
    var seva = el("button", "flex:none;margin:8px 0 0;padding:10px;border:0;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Arial,sans-serif", "⚙️ Seva ya simu (mtandao)");
    seva.type = "button"; seva.onclick = turnSkrini;
    var wimbo = el("button", "flex:none;margin:8px 0 0;padding:10px;border:0;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Arial,sans-serif", "🎵 Mziki wa kusubiri (weka wako)");
    wimbo.type = "button"; wimbo.onclick = muzikiSkrini;
    box.appendChild(tar); box.appendChild(juu); box.appendChild(wrap); box.appendChild(piga); box.appendChild(wimbo); box.appendChild(seva);
    rpc("rekodi", null, { siku: siku }).then(function (r) {
      var list = r.list || [], zote = 0, jibiwa = 0;
      wrap.textContent = "";
      list.forEach(function (m) { if (m.sek != null) { jibiwa++; zote += m.sek; } });
      [["Simu zote", list.length], ["Hazikupokelewa", list.filter(function (m) { return m.sek == null && m.hali !== "inaita"; }).length], ["Muda wa maongezi", muda(zote)]].forEach(function (k) {
        var c = el("div", "flex:1;background:rgba(255,255,255,.08);border-radius:14px;padding:10px 6px;text-align:center");
        c.appendChild(el("div", "font-size:17px;font-weight:900", String(k[1])));
        c.appendChild(el("div", "font-size:10.5px;color:#93a4c7;margin-top:2px", k[0])); juu.appendChild(c);
      });
      list.forEach(function (m) {
        var row = el("div", "display:flex;align-items:center;gap:12px;margin:0 0 8px;padding:11px 12px;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:rgba(255,255,255,.06)");
        row.appendChild(avatar(m.a, 40));
        var t = el("div", "flex:1;min-width:0");
        t.appendChild(el("div", "font-size:14px;font-weight:900", (m.a || "-") + " → " + (m.b || "-")));
        var sasa = m.hali === "inaita" ? "Inaita sasa" : m.hali === "imepokelewa" ? "Wanaongea sasa" : m.sek == null ? "Haikupokelewa" : "Waliongea " + muda(m.sek);
        var d = new Date(new Date(m.saa).getTime() + 3 * 3600000).toISOString().slice(11, 16);
        t.appendChild(el("div", "font-size:12px;margin-top:3px;color:" + (sasa === "Haikupokelewa" ? "#fca5a5" : "#86efac"), (m.video ? "🎥 " : "📞 ") + d + " • " + sasa));
        row.appendChild(t); wrap.appendChild(row);
        if (m.sauti && cfg.sauti) {
          var sk = el("button", "flex:none;width:auto;margin:0;padding:8px 11px;border:0;border-radius:12px;background:#f59e0b;color:#0b1224;font:900 12px Arial,sans-serif", "▶️ Sikiliza");
          sk.type = "button"; row.appendChild(sk);
          sk.onclick = function () {
            sk.disabled = true; sk.textContent = "Inafungua...";
            cfg.sauti({ p_role: "h", p_token: "", p_action: "sikiliza", p_id: m.id }).then(function (x) {
              var bin = atob(x.data), u = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
              var au = document.createElement("audio"); au.controls = true; au.autoplay = true; au.style.cssText = "display:block;width:100%;margin:0 0 10px";
              au.src = URL.createObjectURL(new Blob([u], { type: x.mime })); sk.remove(); wrap.insertBefore(au, row.nextSibling);
            }).catch(function (e) { sk.disabled = false; sk.textContent = "▶️ Sikiliza"; say(e.message || "Imeshindikana."); });
          };
        }
      });
      if (!list.length) wrap.appendChild(el("div", "text-align:center;padding:24px;color:#93a4c7", "Hakuna simu siku hii."));
    }).catch(function (e) { wrap.textContent = e.message || "Imeshindikana."; });
  }
  function pigaMenu() {
    var box = sheet("📞 Piga");
    box.appendChild(btn("📞 Piga kawaida (sauti)", "#16a34a", function () { pick(false); }));
    box.appendChild(btn("🎥 Piga video", "#0e7490", function () { pick(true); }));
    box.appendChild(btn("← Rudi", "#64748b", function () { rekodi(); }));
  }

  var fab = null;
  function fabPaint(on) {
    var show = on && (mfanyakazi() || ni_hq()) && !call && !panel;
    /* mfanyakazi: kitufe kinakaa pembeni ya ⚙️ Setting */
    var pembeni = false;
    Array.prototype.forEach.call(document.querySelectorAll(".setiRow"), function (row) {
      var b = row.querySelector("[data-pigaf]");
      if (!(on && mfanyakazi())) { if (b) b.remove(); return; }
      if (!b) {
        b = el("button", "width:auto;margin:0 8px 0 0;padding:4px 10px;line-height:1.3;border:1px solid #fff;border-radius:99px;background:linear-gradient(135deg,#22c55e,#0f766e);color:#fff;font-weight:900;font-size:11.5px;box-shadow:0 1px 4px rgba(15,118,110,.4);align-self:center;min-height:0", "📞 Piga");
        b.type = "button"; b.setAttribute("data-pigaf", "1"); b.setAttribute("aria-label", "Piga simu kwa wafanyakazi"); row.insertBefore(b, row.firstChild);
      }
      pembeni = true;
    });
    if (pembeni) show = false;
    if (!fab && show) {
      fab = el("button", "position:fixed;right:14px;bottom:92px;z-index:98000;width:60px;height:60px;margin:0;padding:0;border:2px solid #fff;border-radius:50%;background:linear-gradient(135deg,#22c55e,#0f766e);color:#fff;font-size:27px;box-shadow:0 10px 26px rgba(15,118,110,.55)", "📞");
      fab.type = "button"; fab.setAttribute("aria-label", "Piga simu kwa wafanyakazi"); fab.setAttribute("data-pigaf", "1"); document.body.appendChild(fab);
    }
    if (fab) {
      var hq = ni_hq(), alama = hq ? "📒" : "📞";
      if (fab.textContent !== alama) { fab.textContent = alama; fab.setAttribute("aria-label", hq ? "Waliopigiana" : "Piga simu kwa wafanyakazi"); }
      fab.style.display = show ? "block" : "none";
    }
  }

  function open(to, name) {
    if (!to && mfanyakazi()) return wafanyakazi();
    var toaOrodha = !to;
    // mteja anapiga huduma kwa wateja moja kwa moja: anachagua sauti au video tu
    if (!to && mteja()) { to = "hq"; name = "Huduma kwa Wateja"; }
    var box = sheet(name ? (mteja() ? "Piga " + name : "Piga: " + name) : "📞 Piga");
    box.appendChild(btn("📞 Piga kawaida (sauti)", "#16a34a", function () { to ? start(to, name, false) : pick(false); }));
    box.appendChild(btn("🎥 Piga video", "#0e7490", function () { to ? start(to, name, true) : pick(true); }));
    if (toaOrodha && missed.length) { var list = el("div", ""); box.appendChild(list); fillMissed(list); seen(); }
    box.appendChild(btn("Funga", "#64748b", closePanel));
  }

  /* ---------- simu zilizokosa ---------- */
  function jinaLa(j) { return mteja() && String(j).indexOf("HQ") === 0 ? "Huduma kwa Wateja" : String(j || "-"); }
  function saa(t) {
    var d = new Date(t), two = function (n) { return (n < 10 ? "0" : "") + n; }, h = two(d.getHours()) + ":" + two(d.getMinutes());
    return d.toDateString() === new Date().toDateString() ? "leo " + h : two(d.getDate()) + "/" + two(d.getMonth() + 1) + " " + h;
  }
  function ya(kundi) { return kundi ? missed.filter(function (m) { return String(m.to).split(":")[0] === kundi; }) : missed; }
  function fillMissed(box) {
    var rows = ya(box.getAttribute("data-piga-list"));
    box.textContent = "";
    if (!rows.length) return;
    box.appendChild(el("b", "display:block;margin-top:6px;color:#b91c1c;font:900 11.5px Arial,sans-serif", "📵 Simu ulizokosa"));
    rows.forEach(function (m) {
      var row = el("div", "display:flex;align-items:center;gap:6px;margin-top:4px;padding:3px 8px;border-radius:8px;border:1px solid #fecaca;background:" + (m.mpya ? "#fee2e2" : "#fff"));
      var txt = el("div", "flex:1;min-width:0;font:700 11.5px/1.3 Arial,sans-serif;color:#0f172a", (m.video ? "🎥 " : "📞 ") + jinaLa(m.jina));
      txt.appendChild(el("div", "font-weight:400;color:#64748b;font-size:10px", saa(m.wakati)));
      var b = el("button", "border:0;border-radius:8px;padding:5px 9px;min-height:0;background:#16a34a;color:#fff;font:900 11px Arial,sans-serif;width:auto;margin:0", "Mpigie");
      b.type = "button"; b.onclick = function () { open(m.to, jinaLa(m.jina)); };
      row.appendChild(txt); row.appendChild(b); box.appendChild(row);
    });
  }
  function badges() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-piga], button.piga, [data-piga-badge]"), function (b) {
      var n = b.querySelector(".piga-n"), k = b.getAttribute("data-piga-badge");
      var idadi = k ? ya(k).filter(function (m) { return m.mpya; }).length : unseen;
      if (!idadi) { if (n) n.remove(); return; }
      if (!n) { n = el("span", "display:inline-block;margin-left:4px;min-width:18px;padding:0 4px;border-radius:999px;background:#dc2626;color:#fff;font:900 11px/18px Arial,sans-serif;text-align:center;vertical-align:top"); n.className = "piga-n"; b.appendChild(n); }
      if (n.textContent !== String(idadi)) n.textContent = String(idadi);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-piga-list]"), function (box) {
      var sig = JSON.stringify(missed);
      if (box.getAttribute("data-sig") !== sig) { box.setAttribute("data-sig", sig); fillMissed(box); }
    });
  }
  function seen(kundi) {
    if (!unseen || (kundi && !ya(kundi).some(function (m) { return m.mpya; }))) return;
    rpc("kosa", null, kundi ? { soma: true, kundi: kundi } : { soma: true }).then(function () {
      // alama nyekundu inaondoka sasa; rangi ya safu inabaki hadi orodha isomwe tena
      ya(kundi).forEach(function (m) { if (m.mpya) { m.mpya = false; unseen = Math.max(0, unseen - 1); } });
      badges();
    }).catch(function () {});
  }
  function kosa() {
    rpc("kosa").then(function (r) {
      missed = r.list || []; unseen = Number(r.mpya || 0);
      var m = missed[0];
      if (unseen && m && m.mpya && told !== m.id) { told = m.id; say("📵 Ulikosa simu kutoka " + jinaLa(m.jina) + (unseen > 1 ? " (zote " + unseen + ")" : "")); }
      badges();
    }).catch(function () {});
  }
  function mteja() { var w = who(); return !!w && w.role === "c"; }
  function pick(video) {
    var box = sheet((video ? "🎥 " : "📞 ") + "Unampigia nani?");
    var wait = el("div", "text-align:center;padding:14px", "Subiri..."); box.appendChild(wait);
    rpc("nani").then(function (r) {
      wait.remove();
      var list = r.list || [], wrap = el("div", "");
      function draw(q) {
        wrap.textContent = "";
        list.filter(function (p) { return !q || String(p.name + " " + p.cheo).toLowerCase().indexOf(q) >= 0; }).forEach(function (p) {
          wrap.appendChild(btn((p.name || "-") + "  •  " + (p.cheo || ""), "#1d4ed8", function () { start(p.to, p.name, video); }));
        });
        if (!wrap.firstChild) wrap.appendChild(el("div", "text-align:center;padding:12px;color:#64748b", "Hakuna wa kumpigia."));
      }
      if (list.length > 6) {
        var s = el("input", "width:100%;box-sizing:border-box;padding:12px;margin-top:8px;border:1px solid #cbd5e1;border-radius:10px;font-size:15px");
        s.placeholder = "Tafuta jina..."; s.oninput = function () { draw(s.value.trim().toLowerCase()); }; box.appendChild(s);
      }
      box.appendChild(wrap); draw("");
      box.appendChild(btn("Funga", "#64748b", closePanel));
    }).catch(function (e) { wait.textContent = e.message || "Imeshindikana."; box.appendChild(btn("Funga", "#64748b", closePanel)); });
  }

  /* ---------- mlio ---------- */
  var ac = null, ringTimer = null;
  // sauti inafunguliwa mara mtu akigusa skrini (simu huzuia sauti kabla ya hapo)
  function sauti() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {} return ac; }
  document.addEventListener("pointerdown", sauti, true);
  function nota(f, baada, muda, nguvu) {
    var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + baada;
    o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(nguvu, t + 0.02); g.gain.setValueAtTime(nguvu, t + muda - 0.04); g.gain.linearRampToValueAtTime(0, t + muda);
    o.start(t); o.stop(t + muda);
  }
  function mlio(inaingia) {
    try {
      if (!sauti()) return;
      if (!inaingia) return nota(425, 0, 1.2, 0.12);            // unayepiga: "tuuu ... tuuu"
      [0, 0.9].forEach(function (s0) { [659, 784, 988, 784].forEach(function (f, i) { nota(f, s0 + i * 0.17, 0.16, 0.35); }); });
    } catch (e) {}
  }
  function ring(on, inaingia) {
    clearInterval(ringTimer); ringTimer = null;
    if (navigator.vibrate) navigator.vibrate(0);
    if (!on) return;
    var moja = function () { mlio(inaingia); if (inaingia && navigator.vibrate) navigator.vibrate([600, 300, 600, 300, 600]); };
    moja(); ringTimer = setInterval(moja, 3000);
  }

  /* ---------- skrini ya kumsubirisha mteja ---------- */
  var TANGAZO_DUKA = "Ton Phone Accessories. Chaja za simu, kebo za U S B, na betri orijino.";
  var SUBIRI = "Subiri kidogo. Mhudumu wetu atakuhudumia hivi punde.";
  function simbaWeka(c, mid) {
    var w = el("div", "display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 24px;text-align:center");
    w.setAttribute("data-simba", "1");
    w.appendChild(el("div", "font-size:84px", "🎧"));
    w.appendChild(el("div", "font-size:19px;font-weight:900;color:#fff", "TON PHONE ACCESSORIES"));
    w.appendChild(el("div", "font-size:13px;font-weight:800;color:#93c5fd", "🔌 Chaja za simu • Kebo za USB • 🔋 Betri orijino"));
    w.appendChild(el("div", "font-size:15px;font-weight:800;color:#fde68a", SUBIRI));
    mid.appendChild(w); c.simba = w;
  }
  function semaSubiri(c, kisha) {
    try {
      var sy = window.speechSynthesis, u = new SpeechSynthesisUtterance(TANGAZO_DUKA + " " + SUBIRI);
      var sw = (sy.getVoices() || []).filter(function (x) { return /^sw/i.test(x.lang); });
      var v = sw.filter(function (x) { return /female|zuri|rehema/i.test(x.name); })[0] || sw[0];
      u.lang = v ? v.lang : "sw-TZ"; if (v) u.voice = v; u.rate = 0.92; u.pitch = 1.1;
      if (kisha) u.onend = u.onerror = function () { setTimeout(kisha, 700); };
      c.subiriSimu = u; sy.cancel(); sy.speak(u);
    } catch (e) { if (kisha) setTimeout(kisha, 700); }
  }
  /* kwa zamu: mziki (muziki.mp3), kisha sauti ya mhudumu, kisha mziki tena mpaka ipokelewe */
  function simbaAnza(c, ita, kaziWimbo) {   /* kaziWimbo: mfanyakazi anasikia wimbo tu, bila sauti ya "subiri" */
    var hai = function () { return call === c && !c.answered; };
    if (!hai()) return;
    var m, hatua = 0;
    function baadaye(ms, fn) { clearTimeout(c.simbaSaa); c.simbaSaa = setTimeout(function () { if (hai()) fn(); }, ms); }
    /* mziki usipopatikana: mlio wa kawaida, na sauti kila sekunde 20 */
    function bilaMziki() {
      if (!hai() || !c.muziki) return;
      c.muziki = null; ita();
      if (kaziWimbo) return;
      var rudia = function () { semaSubiri(c); baadaye(20000, rudia); };
      baadaye(9000, rudia);
    }
    function piga() {
      var n = ++hatua;
      try { m.currentTime = 0; var q = m.play(); if (q) q.catch(bilaMziki); } catch (e) { return bilaMziki(); }
      if (kaziWimbo) { m.loop = true; return; }
      m.onended = function () { if (n === hatua && hai()) ongea(); };
      baadaye(16000, ongea);   /* wimbo mrefu unakatwa hapa ili sauti isikike */
    }
    function ongea() {
      var n = ++hatua, endelea = function () { if (n === hatua && hai() && c.muziki) piga(); };
      m.pause();
      var bilaFaili = function () { if (c.salamu && n === hatua && hai()) { c.salamu = null; semaSubiri(c, endelea); } };
      try { var s = c.salamu = new Audio("salamu.mp3"); s.onended = function () { c.salamu = null; setTimeout(endelea, 700); }; s.onerror = bilaFaili; var q = s.play(); if (q) q.catch(bilaFaili); } catch (e) { c.salamu = null; semaSubiri(c, endelea); }
      baadaye(20000, endelea);   /* simu isiyoweza kuongea: mziki unarudi wenyewe */
    }
    try { m = new Audio(muzikiWangu || "muziki.mp3"); m.volume = 0.7; c.muziki = m; m.onerror = bilaMziki; piga(); } catch (e) { c.muziki = {pause: function () {}}; bilaMziki(); }
  }
  function simbaZima(c) { clearTimeout(c.simbaSaa); if (c.salamu) { c.salamu.pause(); c.salamu = null; } if (c.muziki) { c.muziki.pause(); c.muziki = null; } if (window.speechSynthesis && c.subiriSimu) speechSynthesis.cancel(); }

  /* ---------- skrini ya simu ---------- */
  function screen(c) {
    var root = el("div", "position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483640;background:#020617;color:#fff;display:flex;flex-direction:column;font-family:Arial,sans-serif");
    var head = el("div", "text-align:center;padding:28px 12px 10px");
    head.appendChild(el("b", "display:block;font-size:22px", c.name || ""));
    c.status = el("div", "margin-top:6px;color:#94a3b8;font-weight:700", ""); head.appendChild(c.status);
    var mid = el("div", "flex:1;position:relative;min-height:0;display:flex;align-items:center;justify-content:center");
    c.remote = el("video", "width:100%;height:100%;object-fit:cover;" + (c.video ? "" : "display:none"));
    c.remote.autoplay = true; c.remote.playsInline = true;
    mid.appendChild(c.remote);
    if (c.subiri) { if (c.video) c.remote.style.display = "none"; simbaWeka(c, mid); }
    else if (!c.video) mid.appendChild(el("div", "font-size:90px", "👤"));
    c.local = el("video", "position:absolute;right:10px;bottom:10px;width:96px;height:128px;object-fit:cover;border-radius:12px;border:2px solid #fff;" + (c.video ? "" : "display:none"));
    c.local.autoplay = true; c.local.playsInline = true; c.local.muted = true;
    mid.appendChild(c.local);
    c.bar = el("div", "display:flex;gap:10px;padding:14px 14px 28px");
    root.appendChild(head); root.appendChild(mid); root.appendChild(c.bar);
    document.body.appendChild(root); c.root = root;
  }
  function controls(c) {
    c.bar.textContent = "";
    var mic = btn("🎙️ Zima sauti", "#334155", function () {
      var t = c.stream && c.stream.getAudioTracks()[0]; if (!t) return;
      t.enabled = !t.enabled; mic.textContent = t.enabled ? "🎙️ Zima sauti" : "🔇 Washa sauti";
    });
    c.bar.appendChild(mic);
    var sp = btn("🔈 Spika", "#334155", function () {
      if (c.spika) { spikaZima(c); sp.textContent = "🔈 Spika"; sp.style.background = "#334155"; return; }
      var ctx = sauti(), st = c.remote.srcObject;
      if (!ctx || !st) { say("Subiri simu iunganike, kisha gusa Spika."); return; }
      try {
        var src = ctx.createMediaStreamSource(st), g = ctx.createGain(), k = ctx.createDynamicsCompressor();
        g.gain.value = 1.7; src.connect(g); g.connect(k); k.connect(ctx.destination);
        c.remote.muted = true; c.spika = [src, g, k];
        sp.textContent = "🔊 Spika ON"; sp.style.background = "#15803d";
      } catch (e) { say("Simu hii haikubali kuwasha spika."); }
    });
    c.bar.appendChild(sp);
    if (c.video) {
      var cam = btn("📷 Zima picha", "#334155", function () {
        var t = c.stream && c.stream.getVideoTracks()[0]; if (!t) return;
        t.enabled = !t.enabled; cam.textContent = t.enabled ? "📷 Zima picha" : "📷 Washa picha";
      });
      c.bar.appendChild(cam);
    }
    c.bar.appendChild(btn("📵 Kata", "#dc2626", function () { end(true); }));
    Array.prototype.forEach.call(c.bar.children, function (b) { b.style.fontSize = "13px"; b.style.padding = "14px 4px"; b.style.minWidth = "0"; });
  }
  function spikaZima(c) {
    if (!c.spika) return;
    c.spika.forEach(function (n) { try { n.disconnect(); } catch (e) {} });
    c.spika = null; if (c.remote) c.remote.muted = false;
  }
  /* Simu za kazi zinarekodiwa KWA TAARIFA YA SAUTI, kama mitandao ya simu. Tangazo lisiposikika, simu hairekodiwi.
     Simu za wateja pia: mteja analisikia tangazo, na anayerekodi ni mfanyakazi/HQ. */
  var REK = "a=x-ton-rek:1", REK_M = "a=x-ton-rek:2", TANGAZO = "Tahadhari. Simu hii itarekodiwa.";
  function tangazo(c, kisha) {
    var imekwisha = false, sasa = false;
    function mwisho(ok) { if (imekwisha) return; imekwisha = true; if (ok) c.sikika = true; if (kisha) kisha(); }
    /* sauti ya simu yenyewe: inatumika tu kama faili ya sauti iliyorekodiwa (tangazo.mp3) haipo */
    function yaSimu() {
      if (sasa || imekwisha) return; sasa = true;
      try {
        var sy = window.speechSynthesis, u = new SpeechSynthesisUtterance(TANGAZO);
        var sw = (sy.getVoices() || []).filter(function (x) { return /^sw/i.test(x.lang); });
        var v = sw.filter(function (x) { return /female|zuri|rehema/i.test(x.name); })[0] || sw[0];
        u.lang = v ? v.lang : "sw-TZ"; if (v) u.voice = v;
        u.rate = 0.92; u.pitch = 1.15; u.volume = 1; u.onend = function () { mwisho(true); }; u.onerror = function () { mwisho(false); };
        c.tangazoSimu = u; sy.cancel(); sy.speak(u);
      } catch (e) { mwisho(false); }
    }
    setTimeout(function () { mwisho(false); }, 9000);
    try {
      var au = new Audio("tangazo.mp3"); c.tangazoSauti = au;
      au.onended = function () { mwisho(true); }; au.onerror = yaSimu;
      var p = au.play(); if (p) p.catch(yaSimu);
    } catch (e) { yaSimu(); }
  }
  function nukta(c) {   /* alama ndogo nyekundu wakati wa kurekodi */
    if (!c.root || c.root.querySelector("[data-rek]")) return;
    var d = el("span", "display:block;width:11px;height:11px;margin:8px auto 0;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444");
    d.setAttribute("data-rek", "1"); d.setAttribute("aria-label", "Inarekodiwa"); c.root.firstChild.appendChild(d);
  }
  function rekAnza(c) {
    if (c.rek || !c.stream || !c.remote.srcObject || !window.MediaRecorder) return;
    if (!c.sikika) { if ((c.rekSubiri = (c.rekSubiri || 0) + 1) < 8) setTimeout(function () { if (call === c) rekAnza(c); }, 1000); return; }
    var ctx = sauti(); if (!ctx || !ctx.createMediaStreamDestination) return;
    try {
      var out = ctx.createMediaStreamDestination(), k = ctx.createDynamicsCompressor(), g = ctx.createGain(), w = who();
      var a = ctx.createMediaStreamSource(c.stream), b = ctx.createMediaStreamSource(c.remote.srcObject);
      var h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 100;
      a.connect(h); b.connect(h); h.connect(k); k.connect(g); g.gain.value = 1.6; g.connect(out);
      var aina = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/mp4";
      var m = new MediaRecorder(out.stream, { mimeType: aina, audioBitsPerSecond: 24000 }), vipande = [], id = c.id;
      m.ondataavailable = function (e) { if (e.data && e.data.size) vipande.push(e.data); };
      m.onstop = function () {
        [a, b, h, k, g].forEach(function (n) { try { n.disconnect(); } catch (e) {} });
        var f = new FileReader();
        f.onload = function () {
          var data = String(f.result).split(",")[1] || "";
          var tuma = function (tena) { cfg.sauti({ p_role: w.role, p_token: w.token || "", p_action: "weka", p_id: id, p_data: data, p_mime: aina }).catch(function () { if (tena) setTimeout(function () { tuma(false); }, 8000); }); };
          if (data.length >= 200 && cfg.sauti) tuma(true);
        };
        f.readAsDataURL(new Blob(vipande, { type: aina }));
      };
      m.start(1000); c.rek = m; nukta(c);
      c.rekSaa = setTimeout(function () { rekMaliza(c); }, 600000);
    } catch (e) {}
  }
  function rekMaliza(c) { clearTimeout(c.rekSaa); if (c.rek && c.rek.state !== "inactive") c.rek.stop(); }
  function media(video) {
    if (!navigator.mediaDevices || !window.RTCPeerConnection) return Promise.reject(new Error("Simu hii haiwezi kupiga ndani ya app."));
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, voiceIsolation: true },
      video: video ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } } : false
    }).catch(function () { throw new Error(video ? "Ruhusu kamera na maikrofoni, kisha jaribu tena." : "Ruhusu maikrofoni, kisha jaribu tena."); });
  }
  function peer(c) {
    var pc = new RTCPeerConnection({ iceServers: ICE, bundlePolicy: "max-bundle", iceCandidatePoolSize: 2 }); c.pc = pc;
    c.stream.getTracks().forEach(function (t) { pc.addTrack(t, c.stream); });
    pc.ontrack = function (ev) { c.remote.srcObject = ev.streams[0]; var p = c.remote.play(); if (p) p.catch(function () {}); };
    pc.onconnectionstatechange = function () {
      if (call !== c) return;
      if (pc.connectionState === "connected") { c.since = c.since || Date.now(); c.status.textContent = "Mmeunganishwa"; if (c.rekodiHii) { if (cfg.sauti) setTimeout(function () { if (call === c) rekAnza(c); }, 300); else nukta(c); } }
      if (pc.connectionState === "disconnected") c.status.textContent = "Mtandao unasuasua...";
      if (pc.connectionState === "failed") { say("Mtandao haukuweza kuunganisha simu. Jaribu WiFi au tena."); end(true); }
    };
    return pc;
  }
  /* subiri njia za mtandao: ikipatikana njia ya TURN (relay) inaendelea haraka, vinginevyo hadi sekunde 7 */
  function gathered(pc) {
    return new Promise(function (ok) {
      if (pc.iceGatheringState === "complete") return ok();
      var imeisha = false, relay = null;
      function mwisho() { if (imeisha) return; imeisha = true; clearTimeout(t); clearTimeout(relay); ok(); }
      var t = setTimeout(mwisho, 7000);
      pc.addEventListener("icegatheringstatechange", function () { if (pc.iceGatheringState === "complete") mwisho(); });
      pc.addEventListener("icecandidate", function (ev) { if (ev.candidate && / typ relay/.test(ev.candidate.candidate) && !relay) relay = setTimeout(mwisho, 800); });
    });
  }
  /* Opus: rekebisha vipande vya sauti vinavyopotea (FEC), usikate sauti ukinyamaza (DTX), ubora wa 32 kbps */
  function sautiBora(sdp) {
    var m = /a=rtpmap:(\d+) opus\/48000/i.exec(sdp);
    if (!m) return sdp;
    return sdp.replace(new RegExp("a=fmtp:" + m[1] + " ([^\r\n]*)"), function (x, zamani) {
      var v = zamani.split(";").filter(function (k) { return k && !/^(useinbandfec|usedtx|maxaveragebitrate|stereo)=/.test(k); });
      return "a=fmtp:" + m[1] + " " + v.concat("useinbandfec=1", "usedtx=0", "maxaveragebitrate=32000", "stereo=0").join(";");
    });
  }
  function end(tell) {
    var c = call; if (!c) return;
    call = null; ring(false); clearInterval(c.poll);
    if (tell && c.id) rpc("kata", c.id).catch(function () {});
    rekMaliza(c);
    if (c.tangazoSauti) c.tangazoSauti.pause();
    if (window.speechSynthesis && c.tangazoSimu) speechSynthesis.cancel();
    spikaZima(c);
    simbaZima(c);
    if (c.pc) c.pc.close();
    if (c.stream) c.stream.getTracks().forEach(function (t) { t.stop(); });
    if (c.root) c.root.remove();
  }
  function watch(c) {
    c.poll = setInterval(function () {
      if (call !== c || !c.id || c.busy) return;
      c.busy = true;
      rpc("hali", c.id).then(function (r) {
        c.busy = false;
        if (call !== c) return;
        if (r.hali === "imekataliwa") { say("Simu imekataliwa."); return end(false); }
        if (r.hali === "hakupokea") { if (c.offer) { end(false); return kosa(); } say("Hakupokea."); return end(false); }
        if (r.hali === "imeisha") { say("Simu imeisha."); return end(false); }
        if (r.hali === "imepokelewa" && r.answer && !c.answered) {
          c.answered = true; ring(false); simbaZima(c); c.status.textContent = "Inaunganisha...";
          if (c.simba) { simbaZima(c); c.simba.remove(); c.simba = null; if (c.video) c.remote.style.display = ""; else c.remote.parentNode.insertBefore(el("div", "font-size:90px", "👤"), c.local); }
          c.rekodiHii = r.answer.indexOf(REK) !== -1;
          c.pc.setRemoteDescription({ type: "answer", sdp: r.answer }).catch(function () { say("Imeshindikana kuunganisha."); end(true); });
        }
      }).catch(function () { c.busy = false; });
    }, 2000);
  }
  function start(to, name, video) {
    closePanel();
    if (call) return;
    var c = call = { name: name, video: video, subiri: mteja() };
    screen(c); c.status.textContent = "Inapiga..."; controls(c);
    var mt = mteja(), kazi = !mt && !!cfg.sauti;
    turnTayari().then(function () { return media(video); }).then(function (stream) {
      if (call !== c) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      c.stream = stream; c.local.srcObject = stream;
      var pc = peer(c);
      /* mteja analisikia tangazo kwanza, ndipo simu inaondoka */
      var kwanza = mt ? new Promise(function (ok) { c.status.textContent = "Inapiga..."; tangazo(c, ok); }) : Promise.resolve();
      return kwanza.then(function () { return call === c ? pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return gathered(pc); }) : null; }).then(function () {
        if (call !== c) return;
        var alama = kazi ? REK : (mt && c.sikika ? REK_M : "");
        return rpc("piga", null, { to: to, video: video, offer: sautiBora(pc.localDescription.sdp) + (alama ? alama + "\r\n" : "") }).then(function (r) {
          if (call !== c) { rpc("kata", r.id).catch(function () {}); return; }
          c.id = r.id; c.status.textContent = "Inaita..."; watch(c);
          var ita = function () { if (call === c && !c.answered) ring(true, false); };
          if (kazi) tangazo(c, function () { if (call === c && !c.answered) simbaAnza(c, ita, true); }); else if (mt) simbaAnza(c, ita); else ita();
        });
      });
    }).catch(function (e) { if (call === c) { say(e.message || "Simu haikupigika."); end(false); } });
  }
  function incoming(r) {
    closePanel();
    var c = call = { id: r.id, name: mteja() && String(r.jina).indexOf("HQ") === 0 ? "Huduma kwa Wateja" : r.jina, video: !!r.video, offer: r.offer };
    screen(c); c.status.textContent = c.video ? "Simu ya video inaingia..." : "Simu inaingia...";
    var rek = /a=x-ton-rek:[12]/.test(String(r.offer)); if (rek && window.speechSynthesis) speechSynthesis.getVoices();
    c.bar.appendChild(btn("📵 Kataa", "#dc2626", function () { end(true); }));
    c.bar.appendChild(btn("✅ Pokea", "#16a34a", function () { answer(c); }));
    ring(true, true); watch(c);
  }
  function answer(c) {
    if (call !== c) return;
    ring(false); c.status.textContent = "Inaunganisha..."; controls(c);
    var wa_mteja = String(c.offer).indexOf(REK_M) !== -1, rek = wa_mteja || String(c.offer).indexOf(REK) !== -1;
    var tayari = new Promise(function (ok) { if (rek) tangazo(c, ok); else ok(); });
    tayari.then(turnTayari).then(function () { if (call !== c) return null; return media(c.video).then(function (stream) {
      if (call !== c) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      c.stream = stream; c.local.srcObject = stream;
      var pc = peer(c);
      return pc.setRemoteDescription({ type: "offer", sdp: c.offer })
        .then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a); })
        .then(function () { return gathered(pc); })
        .then(function () { if (call !== c) return; if (rek && c.sikika) { nukta(c); if (wa_mteja && cfg.sauti) c.rekodiHii = true; } return rpc("pokea", c.id, { answer: sautiBora(pc.localDescription.sdp) + (rek && c.sikika ? REK + "\r\n" : "") }); });
    }); }).catch(function (e) { if (call === c) { say(e.message || "Imeshindikana."); end(true); } });
  }

  /* ---------- alama ya simu (juu) na kusikiliza simu zinazoingia ---------- */
  function icons(on) { Array.prototype.forEach.call(document.querySelectorAll("[data-piga]"), function (b) { b.style.display = on && (who() || {}).role !== "h" ? "inline-block" : "none"; }); }
  function tick() {
    var w = who(), key = w ? w.role + "|" + (w.token || "") : "";
    fabPaint(!!key && ready === key);
    if (!key) { icons(false); missed = []; unseen = 0; told = ""; badges(); ready = ""; if (call) end(false); closePanel(); return; }
    if (checking || (document.hidden && (ready !== key || turns++ % 3 !== 0))) return;
    if (call && ready === key) return;
    if (turns++ % 4 === 0 || ready !== key) kosa(); else badges();
    checking = true;
    // kitufe kinaonekana tu pale seva inapokubali simu
    rpc("ingia").then(function (r) {
      checking = false; ready = key; icons(true); if (turnYa !== key) { turnYa = key; turnVuta(); muzikiVuta(); if (ni_hq()) turnKumbusha(); if (!ni_hq() && !mteja()) arifaSimu(); }
      if (r.id && !call) incoming(r);
    }).catch(function () { checking = false; });
  }
  window.TonPiga = {
    init: function (options) {
      cfg = options;
      // hakuna kitufe kinachoelea: ukurasa wenyewe unaweka alama ya [data-piga] juu
      document.addEventListener("click", function (ev) {
        var t = ev.target && ev.target.closest ? ev.target : null;
        if (!t) return;
        var one = t.closest("[data-pigaw]");
        if (one) return open(one.getAttribute("data-pigaw"), one.getAttribute("data-name"));
        if (t.closest("[data-piga]")) return open();
        if (t.closest("[data-pigaf]")) { if (fab) fab.style.display = "none"; return ni_hq() ? rekodi() : wafanyakazi(); }
        var tag = t.closest("[data-piga-badge]");
        if (tag) setTimeout(function () { badges(); seen(tag.getAttribute("data-piga-badge")); }, 800);
      });
      setInterval(tick, 4000); setTimeout(tick, 1500);
    },
    open: open,
    wafanyakazi: wafanyakazi,
    paint: badges,
    on: function () { return !!ready && !!who(); }
  };
})();
