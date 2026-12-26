/* TON PHONE: simu za ndani ya mfumo (sauti na video). Seva: public.simu */
(function () {
  if (window.TonPiga) return;
  var cfg = null, ready = "", panel = null, call = null, checking = false;
  var ICE = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];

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
    var n = el("div", "position:fixed;left:16px;right:16px;bottom:90px;z-index:2147483647;background:#0f172a;color:#fff;padding:12px;border-radius:12px;text-align:center;font:700 14px Arial,sans-serif", t);
    document.body.appendChild(n); setTimeout(function () { n.remove(); }, 4500);
  }

  /* ---------- orodha ya kuchagua ---------- */
  function closePanel() { if (panel) { panel.remove(); panel = null; } }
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
  function open(to, name) {
    // mteja anapiga huduma kwa wateja moja kwa moja: anachagua sauti au video tu
    if (!to && mteja()) { to = "hq"; name = "Huduma kwa Wateja"; }
    var box = sheet(name ? (mteja() ? "Piga " + name : "Piga: " + name) : "📞 Piga");
    box.appendChild(btn("📞 Piga kawaida (sauti)", "#16a34a", function () { to ? start(to, name, false) : pick(false); }));
    box.appendChild(btn("🎥 Piga video", "#0e7490", function () { to ? start(to, name, true) : pick(true); }));
    box.appendChild(btn("Funga", "#64748b", closePanel));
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
  function beep() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 480; g.gain.value = 0.2; o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.9);
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([500, 200, 500]);
  }
  function ring(on) { clearInterval(ringTimer); ringTimer = null; if (on) { beep(); ringTimer = setInterval(beep, 2500); } else if (navigator.vibrate) navigator.vibrate(0); }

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
    if (!c.video) mid.appendChild(el("div", "font-size:90px", "👤"));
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
    if (c.video) {
      var cam = btn("📷 Zima picha", "#334155", function () {
        var t = c.stream && c.stream.getVideoTracks()[0]; if (!t) return;
        t.enabled = !t.enabled; cam.textContent = t.enabled ? "📷 Zima picha" : "📷 Washa picha";
      });
      c.bar.appendChild(cam);
    }
    c.bar.appendChild(btn("📵 Kata", "#dc2626", function () { end(true); }));
  }
  function media(video) {
    if (!navigator.mediaDevices || !window.RTCPeerConnection) return Promise.reject(new Error("Simu hii haiwezi kupiga ndani ya app."));
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: video ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } } : false
    }).catch(function () { throw new Error(video ? "Ruhusu kamera na maikrofoni, kisha jaribu tena." : "Ruhusu maikrofoni, kisha jaribu tena."); });
  }
  function peer(c) {
    var pc = new RTCPeerConnection({ iceServers: ICE }); c.pc = pc;
    c.stream.getTracks().forEach(function (t) { pc.addTrack(t, c.stream); });
    pc.ontrack = function (ev) { c.remote.srcObject = ev.streams[0]; var p = c.remote.play(); if (p) p.catch(function () {}); };
    pc.onconnectionstatechange = function () {
      if (call !== c) return;
      if (pc.connectionState === "connected") { c.since = c.since || Date.now(); c.status.textContent = "Mmeunganishwa"; }
      if (pc.connectionState === "disconnected") c.status.textContent = "Mtandao unasuasua...";
      if (pc.connectionState === "failed") { say("Mtandao haukuweza kuunganisha simu. Jaribu WiFi au tena."); end(true); }
    };
    return pc;
  }
  function gathered(pc) {
    return new Promise(function (ok) {
      if (pc.iceGatheringState === "complete") return ok();
      var t = setTimeout(ok, 3000);
      pc.addEventListener("icegatheringstatechange", function () { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } });
    });
  }
  function end(tell) {
    var c = call; if (!c) return;
    call = null; ring(false); clearInterval(c.poll);
    if (tell && c.id) rpc("kata", c.id).catch(function () {});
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
        if (r.hali === "hakupokea") { say("Hakupokea."); return end(false); }
        if (r.hali === "imeisha") { say("Simu imeisha."); return end(false); }
        if (r.hali === "imepokelewa" && r.answer && !c.answered) {
          c.answered = true; ring(false); c.status.textContent = "Inaunganisha...";
          c.pc.setRemoteDescription({ type: "answer", sdp: r.answer }).catch(function () { say("Imeshindikana kuunganisha."); end(true); });
        }
      }).catch(function () { c.busy = false; });
    }, 2000);
  }
  function start(to, name, video) {
    closePanel();
    if (call) return;
    var c = call = { name: name, video: video };
    screen(c); c.status.textContent = "Inapiga..."; controls(c);
    media(video).then(function (stream) {
      if (call !== c) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      c.stream = stream; c.local.srcObject = stream;
      var pc = peer(c);
      return pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return gathered(pc); }).then(function () {
        if (call !== c) return;
        return rpc("piga", null, { to: to, video: video, offer: pc.localDescription.sdp }).then(function (r) {
          if (call !== c) { rpc("kata", r.id).catch(function () {}); return; }
          c.id = r.id; c.status.textContent = "Inaita..."; ring(true); watch(c);
        });
      });
    }).catch(function (e) { if (call === c) { say(e.message || "Simu haikupigika."); end(false); } });
  }
  function incoming(r) {
    closePanel();
    var c = call = { id: r.id, name: mteja() && String(r.jina).indexOf("HQ") === 0 ? "Huduma kwa Wateja" : r.jina, video: !!r.video, offer: r.offer };
    screen(c); c.status.textContent = c.video ? "Simu ya video inaingia..." : "Simu inaingia...";
    c.bar.appendChild(btn("📵 Kataa", "#dc2626", function () { end(true); }));
    c.bar.appendChild(btn("✅ Pokea", "#16a34a", function () { answer(c); }));
    ring(true); watch(c);
  }
  function answer(c) {
    if (call !== c) return;
    ring(false); c.status.textContent = "Inaunganisha..."; controls(c);
    media(c.video).then(function (stream) {
      if (call !== c) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      c.stream = stream; c.local.srcObject = stream;
      var pc = peer(c);
      return pc.setRemoteDescription({ type: "offer", sdp: c.offer })
        .then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a); })
        .then(function () { return gathered(pc); })
        .then(function () { if (call === c) return rpc("pokea", c.id, { answer: pc.localDescription.sdp }); });
    }).catch(function (e) { if (call === c) { say(e.message || "Imeshindikana."); end(true); } });
  }

  /* ---------- alama ya simu (juu) na kusikiliza simu zinazoingia ---------- */
  function icons(on) { Array.prototype.forEach.call(document.querySelectorAll("[data-piga]"), function (b) { b.style.display = on ? "inline-block" : "none"; }); }
  function tick() {
    var w = who(), key = w ? w.role + "|" + (w.token || "") : "";
    if (!key) { icons(false); ready = ""; if (call) end(false); closePanel(); return; }
    if (document.hidden || checking) return;
    if (call && ready === key) return;
    checking = true;
    // kitufe kinaonekana tu pale seva inapokubali simu
    rpc("ingia").then(function (r) {
      checking = false; ready = key; icons(true);
      if (r.id && !call) incoming(r);
    }).catch(function () { checking = false; });
  }
  window.TonPiga = {
    init: function (options) {
      cfg = options;
      // hakuna kitufe kinachoelea: ukurasa wenyewe unaweka alama ya [data-piga] juu
      document.addEventListener("click", function (ev) { if (ev.target && ev.target.closest && ev.target.closest("[data-piga]")) open(); });
      setInterval(tick, 4000); setTimeout(tick, 1500);
    },
    open: open,
    on: function () { return !!ready && !!who(); }
  };
})();
