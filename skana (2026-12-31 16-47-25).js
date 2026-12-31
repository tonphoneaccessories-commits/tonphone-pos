/* TON PHONE SKANA: kuingiza stock (HQ) na kuuza (duka / wakala). Inatumia TON_BRIDGE ya index.html. */
(function () {
  var B = window.TON_BRIDGE; if (!B || window.TON_SKANA) return;
  var $ = function (i) { return document.getElementById(i); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function low(s) { return String(s || "").trim().toLowerCase(); }
  function list(a) { return (a || []).filter(Boolean); }
  /* majina yanayokaribiana (tahajia): 0 = tofauti kabisa, 1 = sawa */
  function ufanano(a, b) {
    a = jinaK(a); b = jinaK(b); if (!a || !b) return 0;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    var herufi = 1 - prev[b.length] / Math.max(a.length, b.length);
    var jozi = {}, n = 0;
    for (i = 0; i < a.length - 1; i++) jozi[a.substr(i, 2)] = (jozi[a.substr(i, 2)] || 0) + 1;
    for (i = 0; i < b.length - 1; i++) if (jozi[b.substr(i, 2)] > 0) { jozi[b.substr(i, 2)]--; n++; }
    return Math.max(herufi, a.length + b.length > 2 ? 2 * n / (a.length + b.length - 2) : 0);
  }
  function yanayofanana(n, majinaYote) {
    return majinaYote.map(function (x) { return [x, ufanano(n, x)]; }).filter(function (x) { return x[1] >= 0.62; })
      .sort(function (p, q) { return q[1] - p[1]; }).slice(0, 4).map(function (x) { return x[0]; });
  }
  /* jina moja la bidhaa: nafasi, "-" na herufi kubwa/ndogo havifanyi jina jipya */
  function jinaK(s) { return low(s).replace(/[\s\-_]+/g, ""); }

  /* ---------- kanuni za usalama ---------- */
  function imeiSahihi(c) {
    if (!/^\d{15}$/.test(c)) return false;
    for (var s = 0, i = 0; i < 15; i++) { var d = +c[i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; }
    return s % 10 === 0;
  }
  function sehemu(e) { return String(e).split("/"); }
  function zilizouzwa() {
    var m = {};
    list(B.state().sales).forEach(function (s) { if (s.imei1) m[s.imei1] = 1; if (s.imei2) m[s.imei2] = 1; });
    return m;
  }
  function zilizopo(p) {   /* IMEI za bidhaa hii ambazo bado hazijauzwa */
    var u = zilizouzwa();
    return list(p.scanned_imeis).filter(function (e) { return !sehemu(e).some(function (x) { return u[x]; }); });
  }
  function imeiImesajiliwa(c) {
    return list(B.state().prods).some(function (p) { return list(p.scanned_imeis).some(function (e) { return sehemu(e).indexOf(c) !== -1; }); }) || !!zilizouzwa()[c] || !!mbovuImei[c];
  }
  function ainaKwaTac(c) {
    var t = c.slice(0, 8), jina = {};
    list(B.state().prods).forEach(function (p) { if (list(p.scanned_imeis).some(function (e) { return e.slice(0, 8) === t; })) jina[p.name] = 1; });
    var k = Object.keys(jina); return k.length === 1 ? k[0] : "";   /* aina mbili (mfano 64GB/128GB): uliza */
  }
  function bidhaaKwaCode(code, prods) {
    return prods.filter(function (p) { return !B.isPhone(p) && (p.sku === code || list(p.barcodes).indexOf(code) !== -1); })[0];
  }
  function zangu(who) {
    return list(B.state().prods).filter(function (p) {
      return who === "staff" ? low(p.assigned_emp_id) === low(B.agentId())
        : String(p.branch_id) === String(B.shopId()) && !p.assigned_emp_id && !p.assigned_supplier_id;
    });
  }

  /* ---------- sauti ---------- */
  var ac, akiba = {};
  function fungua() {   /* simu huruhusu sauti pale tu mtu anapogusa: iwashwe kwenye mguso wowote */
    try { if (!ac || ac.state === "closed") ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch (e) {}
  }
  document.addEventListener("pointerdown", fungua, true);
  document.addEventListener("keydown", fungua, true);   /* scanner ya Bluetooth */
  document.addEventListener("visibilitychange", function () { if (!document.hidden && ac) fungua(); });
  function wimbi(hz, s) {   /* mlio wa akiba (faili ndogo ya WAV), pale mlio wa kawaida ukigoma */
    var r = 8000, n = Math.floor(r * s), d = new Uint8Array(44 + n), v = new DataView(d.buffer), t = function (o, x) { for (var i = 0; i < x.length; i++) d[o + i] = x.charCodeAt(i); };
    t(0, "RIFF"); v.setUint32(4, 36 + n, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, r, true); v.setUint32(28, r, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, "data"); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) d[44 + i] = Math.sin(2 * Math.PI * hz * i / r) >= 0 ? 255 : 0;
    var x = ""; for (var j = 0; j < d.length; j++) x += String.fromCharCode(d[j]);
    return "data:audio/wav;base64," + btoa(x);
  }
  function mlioWaAkiba(ok) {
    try { var a = akiba[ok] || (akiba[ok] = new Audio(wimbi(ok ? 2300 : 220, ok ? 0.18 : 0.45))); a.volume = 1; a.currentTime = 0; var p = a.play(); if (p) p.catch(function () {}); } catch (e) {}
  }
  function lia(ok) {
    try {
      fungua();
      if (!ac || ac.state !== "running") mlioWaAkiba(!!ok);
      else {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "square"; o.frequency.value = ok ? 2300 : 220; g.gain.value = 1;   /* "chwi" ya skana ya dukani */ o.connect(g); g.connect(ac.destination);
        o.start(); o.stop(ac.currentTime + (ok ? 0.18 : 0.45));
      }
    } catch (e) { mlioWaAkiba(!!ok); }
    try { navigator.vibrate(ok ? 60 : [120, 60, 120]); } catch (e) {}
  }

  /* ---------- kamera ---------- */
  var cam = null, camOn = false, seen = {}, pending = "", gen = 0;
  var kikundi = null, zoomT = 0, mwisho = 0;
  var ona = {}, jozi = {};   /* simu zinazopitishwa mbele ya kamera (moja au nyingi) */
  function zimaKamera() {
    clearInterval(zoomT); gen++; var c = cam; cam = null; camOn = false;
    if (c) try { c.stop().then(function () { c.clear(); }, function () {}); } catch (e) {}
  }
  function washaKamera(onCode, simu) {
    zimaKamera(); var my = gen;
    var zb = $("sk_stop"); if (zb) { zb.removeAttribute("data-off"); zb.textContent = "⏹ Zima kamera"; $("sk_kata").style.display = ""; }
    var yoteMoja = simu && !!window.BarcodeDetector;   /* Android: inaona barcode zote za boksi kwa pamoja */
    if (!window.Html5Qrcode) { ujumbe("Kamera haijapakia (angalia mtandao). Andika namba au tumia scanner.", false); return; }
    var F = window.Html5QrcodeSupportedFormats;
    var c = new window.Html5Qrcode("sk_cam", { verbose: false, experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      formatsToSupport: F && [F.QR_CODE, F.CODE_128, F.CODE_39, F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.ITF, F.DATA_MATRIX] });
    cam = c;
    c.start({ facingMode: "environment" }, {
      fps: yoteMoja ? 2 : 15,   /* BarcodeDetector ikisoma, hii isichukue nguvu */
      qrbox: function (w, h) { return { width: Math.floor(w), height: Math.floor(Math.min(h, 180)) }; },  /* kisanduku chote kinasoma; fremu ya ndani imefichwa (css) */
      videoConstraints: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 }, advanced: [{ focusMode: "continuous" }] }
    }, function (text) {
      if (my !== gen || yoteMoja) return;
      var code = String(text).trim(), now = Date.now(), last = seen[code] || 0;
      if (simu && !imeiSahihi(code)) return;    /* S/N, EAN n.k. zinapuuzwa kimya */
      mwisho = now;
      seen[code] = now;
      if (now - last < 1500) return;             /* bado iko mbele ya kamera: usihesabu tena */
      if (!imeiSahihi(code) && pending !== code) { pending = code; seen[code] = 0; return; }  /* barcode nyingine: isomeke mara mbili */
      pending = ""; onCode(code);
    }, function () {}).then(function () {
      if (my !== gen) { c.stop().then(function () { c.clear(); }, function () {}); return; }
      camOn = true;
      var cap = {}; try { cap = c.getRunningTrackCapabilities(); } catch (e) {}
      if (yoteMoja) {   /* skana zote za simu zinasoma na kukuza kama za HQ */
        if (!kikundi) kikundi = function (codes) { onCode(codes[0], codes); };
        kikundi.pita = true; somaBoksi(my, onCode);
      }
      if (cap.torch) $("sk_torch").hidden = false;
      if (cap.zoom) {
        var z = $("sk_zoom"); z.hidden = false; z.min = cap.zoom.min; z.max = Math.min(cap.zoom.max, 6); z.step = cap.zoom.step || 0.1; z.value = cap.zoom.min;
        var kuza = function (v) { z.value = v; c.applyVideoConstraints({ advanced: [{ zoom: Number(v) }] }).catch(function () {}); };
        var mkono = false, hatua = [2, 3, 1], k = 0, base = Math.max(1, cap.zoom.min);
        z.oninput = function () { mkono = true; kuza(z.value); try { localStorage.setItem("ton_skana_zoom", z.value); } catch (e) {} };
        mkono = !!(kikundi && kikundi.pita);   /* kupitisha simu: usikuze, eneo liwe pana */
        var hifadhiwa = 0; try { hifadhiwa = Number(localStorage.getItem("ton_skana_zoom")) || 0; } catch (e) {}
        kuza(Math.min(mkono ? hifadhiwa || base * 2.5 : base * 1.5, z.max)); mwisho = Date.now();
        /* haijasoma kwa sekunde 3? inakuza yenyewe (simu ndogo, barcode zilizofifia) */
        zoomT = setInterval(function () {
          if (mkono || Date.now() - mwisho < 3000) return;
          mwisho = Date.now(); kuza(Math.min(base * hatua[k++ % 3], z.max));
        }, 500);
      }
    }).catch(function () { ujumbe("Kamera imekataa. Ruhusu kamera, au andika namba hapa chini.", false); });
  }

  /* Boksi moja: IMEI ya juu ni 1, ya chini ni 2. Barcode nyingine zote zinapuuzwa. */
  function somaBoksi(my, onCode) {
    var det; try { det = new window.BarcodeDetector({ formats: ["code_128", "code_39"] }); } catch (e) { det = new window.BarcodeDetector(); }   /* aina za IMEI tu: haraka */
    var found = {}, start = 0;
    (function tena() {
      if (my !== gen) return;
      var v = document.querySelector("#sk_cam video");
      var kata = $("sk_kata"), wazi = v && v.clientHeight && kata ? Math.max(0.1, Math.min(0.3, kata.clientHeight / v.clientHeight / 2)) : 0.3;   /* kinachoonekana tu */
      (v && v.readyState > 1 ? det.detect(v) : Promise.resolve([])).then(function (r) {
        if (my !== gen) return;
        var now = Date.now();
        if (kikundi && kikundi.pita) { if (r.length) mwisho = now; pitisha(r, v, now); return; }
        r.forEach(function (x) {
          var c = String(x.rawValue).trim(), box = x.boundingBox, y = box.y + box.height / 2;
          if (!imeiSahihi(c) || y < v.videoHeight * (0.5 - wazi) || y > v.videoHeight * (0.5 + wazi)) return;   /* boksi la jirani halihesabiwi */
          if (!start) start = now;
          found[c] = y; mwisho = now;
        });
        if (start && (Object.keys(found).length > 1 || now - start > 700)) {
          var codes = Object.keys(found).sort(function (a, b) { return found[a] - found[b]; }).slice(0, 2);
          var mpya = codes.some(function (c) { return now - (seen[c] || 0) > 1500; });
          codes.forEach(function (c) { seen[c] = now; });
          found = {}; start = 0;
          if (mpya) kikundi ? kikundi(codes) : onCode(codes[0]);
        }
      }, function () {}).then(function () { setTimeout(tena, kikundi && kikundi.pita ? 50 : 120); });
    })();
  }

  /* Maboksi mengi: IMEI mbili za boksi moja ziko juu na chini, karibu karibu. */
  function kusanya(r) {
    var a = [], m = {};
    r.forEach(function (x) {
      var c = String(x.rawValue).trim(), b = x.boundingBox;
      if (!imeiSahihi(c) || m[c]) return;
      m[c] = 1; a.push({ c: c, x: b.x + b.width / 2, y: b.y + b.height / 2, w: Math.max(b.width, b.height) });
    });
    var karibu = [];
    a.forEach(function (p) {
      a.forEach(function (q) {
        var w = Math.max(p.w, q.w), dx = Math.abs(p.x - q.x), dy = q.y - p.y;
        if (dy > 0 && dx < w * 0.35 && dy < w * 0.7) karibu.push({ p: p.c, q: q.c, d: dx + dy });
      });
    });
    karibu.sort(function (i, j) { return i.d - j.d; }).forEach(function (k) {
      if (!jozi[k.p] && !jozi[k.q]) { jozi[k.p] = { c: k.q, juu: true }; jozi[k.q] = { c: k.p, juu: false }; }
    });
    a.forEach(function (p) { if (!ona[p.c]) ona[p.c] = Date.now(); });
  }
  function makundi() {   /* kila kundi ni simu moja */
    var done = {}, out = [];
    Object.keys(ona).forEach(function (c) {
      if (done[c]) return;
      var j = jozi[c], g = j ? (j.juu ? [c, j.c] : [j.c, c]) : [c];
      g.forEach(function (x) { done[x] = 1; }); out.push(g);
    });
    return out;
  }

  /* Pitisha simu: kila simu mpya inaingia yenyewe na kulia. IMEI moja inasubiri kidogo ya pili. */
  function pitisha(r, v, now) {
    var kata = $("sk_kata"), nusu = v && v.clientHeight && kata ? Math.min(0.5, kata.clientHeight / v.clientHeight / 2) : 0.5;
    var wazi = r.filter(function (x) {   /* kinachoonekana tu kwenye kisanduku */
      var b = x.boundingBox, y = b.y + b.height / 2;
      return !v.videoHeight || Math.abs(y / v.videoHeight - 0.5) <= nusu;
    });
    var mpya = {};
    wazi.forEach(function (x) { var c = String(x.rawValue).trim(); if (now - (seen[c] || 0) > 2000) mpya[c] = 1; });
    kusanya(wazi);
    makundi().forEach(function (g) {
      if (g.length < 2 && now - ona[g[0]] < 350) return;
      var tayari = g.every(function (c) { return now - (seen[c] || 0) <= 2000 && !mpya[c]; });
      g.forEach(function (c) { seen[c] = now; delete ona[c]; delete jozi[c]; });
      if (!tayari && kikundi) kikundi(g);
    });
    wazi.forEach(function (x) { var c = String(x.rawValue).trim(); if (seen[c] && !ona[c]) seen[c] = now; });   /* bado mbele ya kamera */
  }

  /* risiti iliyosomwa na simu yenyewe: jina la muuzaji (juu) na namba ya risiti */
  function vichwaVyaRisiti(maandishi) {
    var m = String(maandishi).split(/\r?\n/).map(function (l) { return l.replace(/[|*=_~]+/g, " ").replace(/\s+/g, " ").trim(); }).filter(Boolean);
    var SI_JINA = /receipt|invoice|risiti|ankara|cash sale|delivery|date|tarehe|tel\b|simu\s*:|phone\s*:|p\.?\s?o\.?\s?box|s\.?l\.?p|tin\b|vrn|customer|mteja|ton ?phone|total|jumla|qty|idadi/i;
    var juu = m.slice(0, 10).filter(function (l) { return !SI_JINA.test(l) && (l.match(/[A-Za-z\u4e00-\u9fff]/g) || []).length >= 4 && (l.match(/\d/g) || []).length < 5; });
    var jina = juu.filter(function (l) { return /ltd|limited|traders?|trading|enterprises?|company|\bco\b|shop|store|electronics|accessories|mobile|general|suppl|invest|duka|公司/i.test(l); })[0] || juu[0] || "";
    var no = "", re = /(?:receipt|invoice|risiti|ankara|\binv\b|\brct\b)\s*(?:no\b|number|namba|na\b|#)?\s*[.:#\-]*\s*([A-Z0-9\/\-]*\d[A-Z0-9\/\-]*)/i;
    for (var i = 0; i < m.length && !no; i++) {
      var x = m[i].match(re) || m[i].match(/^(?:no|namba|na)\s*[.:#]+\s*([A-Z0-9\/\-]*\d[A-Z0-9\/\-]*)/i);
      if (x && !/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(x[1])) no = x[1];
    }
    return { supplier: jina.slice(0, 100), ankara: no.slice(0, 100) };
  }

  /* ---------- skrini ---------- */
  var css = document.createElement("style");
  css.textContent = "#sk{position:fixed;inset:0;z-index:2147483000;background:#06122e;color:#fff;overflow:auto;padding:10px;font-family:Arial,sans-serif}" +
    "#sk *{box-sizing:border-box}#sk .top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}#sk b{color:#fea005}" +
    "#sk button{width:auto;margin:0;border:1.5px solid #fea005;background:#000;color:#fea005;border-radius:8px;padding:6px 9px;font-weight:800;font-size:12px}" +
    "#sk button.on{background:#fea005;color:#000}#sk .r{display:flex;gap:6px;margin:6px 0;flex-wrap:wrap}" +
    "#sk input,#sk select{width:100%;margin:0;background:#fff!important;color:#000!important;border-radius:10px;border:0;padding:12px;font-size:16px}" +
    "#sk_kata{max-height:180px;overflow:hidden;border-radius:14px;display:flex;align-items:center;background:#000}#sk_cam video{width:100%!important}#sk #qr-shaded-region{display:none!important}#sk_mengi[hidden]{display:none}#sk_cam{background:#000;flex:0 0 100%;width:100%;overflow:hidden;min-height:60px}#sk_msg{padding:10px;border-radius:10px;font-weight:900;margin:6px 0;display:none}" +
    ".sk-imei{margin:8px 0;border-radius:12px;background:#fff;max-height:178px;overflow:auto;overscroll-behavior:contain;border:2px solid #fea005}.sk-imei>div{display:flex;align-items:center;gap:10px;color:#0f172a;border-bottom:1px solid #cbd5e1;padding:7px 10px;font-weight:900;font-size:15px;letter-spacing:.5px}" +
    ".sk-imei i{flex:0 0 26px;height:26px;border-radius:50%;background:#0e47a1;color:#fff;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:14px;letter-spacing:0}.sk-imei span{flex:1;min-width:0;overflow-wrap:anywhere}.sk-imei em{font-style:normal}" +
    "#sk .kk{display:flex;gap:6px;margin:6px 0}#sk .kk button{flex:1;min-width:0;padding:12px 4px;font-size:15px}#sk .kk button span{font-size:22px}" +
    "#sk #sk_tafuta{font-size:20px;font-weight:800;padding:14px}#sk_watu{max-height:264px;overflow:auto;overscroll-behavior:contain;margin:6px 0}" +
    "#sk #sk_watu button,#sk button.kc{display:block;width:100%;text-align:left;margin:0 0 6px;padding:14px;font-size:20px;background:#fff;color:#06122e;border-color:#fff}" +
    "#sk #sk_watu small,#sk button.kc small{display:block;font-size:12px;opacity:.7}#sk button.kc{background:#fea005;color:#000;border-color:#fea005;margin:6px 0}" +
    "#sk .it{background:#0d2250;border-radius:12px;padding:10px;margin:6px 0}#sk .it small{opacity:.8}#sk .big{width:100%;background:#15803d;border-color:#15803d;color:#fff;font-size:13px;padding:8px}";
  document.head.appendChild(css);
  function ujumbe(t, ok) { var m = $("sk_msg"); if (!m) return; m.style.display = "block"; m.style.background = ok ? "#15803d" : "#b91c1c"; m.textContent = t; }
  function tangaza(t) {
    var m = document.createElement("div"); m.id = "sk_tangazo"; m.textContent = t;
    m.style.cssText = "position:fixed;left:12px;right:12px;top:40%;z-index:2147483647;background:#15803d;color:#fff;padding:18px;border-radius:14px;font:900 16px Arial,sans-serif;text-align:center";
    document.body.appendChild(m); setTimeout(function () { m.remove(); }, 4000);
  }
  function funga() { kikundi = null; zimaKamera(); var s = $("sk"); if (s) s.remove(); }
  function skrini(title, extra, onCode, simu) {
    funga(); seen = {}; pending = ""; ona = {}; jozi = {};
    var s = document.createElement("div"); s.id = "sk";
    s.innerHTML = '<div class="top"><b>' + esc(title) + '</b><button type="button" id="sk_x">✕ Funga</button></div>' + extra +
      '<div id="sk_kata"><div id="sk_cam"></div></div><div class="r"><button type="button" id="sk_stop">⏹ Zima kamera</button><button type="button" id="sk_torch" hidden>🔦 Tochi</button><input id="sk_zoom" type="range" hidden style="flex:1;padding:0"></div>' +
      '<div id="sk_msg"></div><div class="r" style="flex-wrap:nowrap"><input id="sk_in" type="text" autocomplete="off" placeholder="Andika namba / scanner ya Bluetooth"><button type="button" id="sk_go">OK</button></div><div id="sk_list"></div>';
    document.body.appendChild(s);
    var torch = false;
    $("sk_x").onclick = funga;
    $("sk_stop").onclick = function () {
      var zima = !this.getAttribute("data-off");
      if (zima) { zimaKamera(); this.setAttribute("data-off", "1"); $("sk_torch").hidden = $("sk_zoom").hidden = true; torch = false; $("sk_torch").className = ""; }
      else { this.removeAttribute("data-off"); washaKamera(onCode, simu); }
      this.textContent = zima ? "▶ Washa kamera" : "⏹ Zima kamera"; $("sk_kata").style.display = zima ? "none" : "";
    };
    $("sk_torch").onclick = function () { torch = !torch; this.className = torch ? "on" : ""; if (cam) cam.applyVideoConstraints({ advanced: [{ torch: torch }] }).catch(function () {}); };
    function tuma() { var v = $("sk_in").value.trim(); if (v) { $("sk_in").value = ""; onCode(v); } }
    $("sk_go").onclick = tuma;
    $("sk_in").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); tuma(); } };
    washaKamera(onCode, simu);
  }

  /* =================== KUINGIZA STOCK (HQ) =================== */
  function gawaRasimu(k) {   /* rasimu ya zamani iliyochanganya: kila aina inaenda kwake */
    try {
      var o = JSON.parse(localStorage.getItem(k)); if (!o) return;
      [true, false].forEach(function (ph) {
        var mine = list(o.items).filter(function (i) { return !!i.phone === ph; }), nk = k + (ph ? "_s" : "_a");
        if (mine.length && !localStorage.getItem(nk)) localStorage.setItem(nk, JSON.stringify(Object.assign({}, o, { items: mine })));
      });
      localStorage.removeItem(k);
    } catch (e) {}
  }
  function jinaAina(k) { return k === true ? " · Simu" : k === false ? " · Accessory" : ""; }
  function ainaYa(items, phone) { var a = list(items).map(phone); return !a.length || a.some(function (v) { return v !== a[0]; }) ? undefined : a[0]; }
  function ingiza(wapi, simu) {
    var staff = wapi === "st", ghala = wapi === "hq", owner = ghala ? B.hq : staff ? B.stAgent() : B.smShop();
    if (!owner) { B.notice("Chagua wakala kwanza."); return; }
    var x = ghala ? { id: owner, name: "Ghala Kuu (HQ)" } : list(B.state()[staff ? "emps" : "branches"]).filter(function (e) { return e.id === owner; })[0];
    var ZAMANI = "ton_skana_" + wapi + "_" + owner, KEY = ZAMANI + (simu ? "_s" : "_a"), d;
    gawaRasimu(ZAMANI);
    if (simu && !(B.token && B.token())) pakiaMbovu();
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d || { items: [] };   /* rasimu: haipotei simu ikizima */
    var lock = "", pair = false, nusu = "", pokea = wapi !== "st";   /* kupokea mzigo (GRN): ghala kuu au duka */
    function hifadhiRasimu() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
    if (pokea && !String(d.inv || "").trim()) {   /* namba inajiandika yenyewe; risiti au mkono vinaweza kuibadilisha */
      var sasa = new Date(), mbili = function (n) { return ("0" + n).slice(-2); };
      d.inv = "TP-" + mbili(sasa.getDate()) + mbili(sasa.getMonth() + 1) + mbili(sasa.getFullYear() % 100) + "-" + mbili(sasa.getHours()) + mbili(sasa.getMinutes()) + mbili(sasa.getSeconds());
    }
    function majina(isPhone) {
      var m = {}; if (isPhone) list(B.state().phoneModels).forEach(function (p) { m[p.name] = 1; });
      else list(B.state().accModels).forEach(function (p) { m[p.name] = 1; });
      list(B.state().prods).forEach(function (p) { if (B.isPhone(p) === isPhone) m[p.name] = 1; });
      var kwa = {};
      list(B.state().prods).forEach(function (p) { if (B.isPhone(p) === isPhone && !kwa[jinaK(p.name)]) kwa[jinaK(p.name)] = p.name; });   /* jina la kwenye stoku ndilo rasmi */
      Object.keys(m).forEach(function (n) { if (!kwa[jinaK(n)]) kwa[jinaK(n)] = n; });
      return Object.keys(kwa).map(function (k) { return kwa[k]; }).sort();
    }
    function rasmi(n, isPhone) { n = String(n || "").trim(); return majina(isPhone).filter(function (x) { return jinaK(x) === jinaK(n); })[0] || n; }
    function kumbuka(n, isPhone) {   /* jina likiandikwa linahifadhiwa hapohapo, hata ukighairi mzigo */
      n = String(n || "").trim(); if (!n || majina(isPhone).some(function (x) { return jinaK(x) === jinaK(n); }) && !(isPhone && !list(B.state().phoneModels).some(function (p) { return jinaK(p.name) === jinaK(n); }))) return;
      if (isPhone) B.registerModel(n);
      else { var st = B.state(); st.accModels = list(st.accModels).concat([{ id: "am-" + low(n), name: n, created_at: new Date().toISOString() }]); }
      B.save();
    }
    function bei(name, isPhone) {
      var p = list(B.state().prods).filter(function (p) { return B.isPhone(p) === isPhone && low(p.name) === low(name) && Number(p.sell_price) > 0; })[0];
      return p ? { buy: p.buy_price || "", sell: p.sell_price } : { buy: "", sell: "" };
    }
    function kundi(name, isPhone, code) {
      name = rasmi(name, isPhone);
      var it = d.items.filter(function (i) { return i.phone === isPhone && low(i.name) === low(name); })[0];
      if (!it) { var b = bei(name, isPhone); if (d.bei && d.bei[low(name)]) b.buy = d.bei[low(name)]; it = { name: name, phone: isPhone, imeis: [], codes: [], qty: 0, buy: b.buy, sell: b.sell }; d.items.unshift(it); }
      if (!isPhone && code && it.codes.indexOf(code) === -1) it.codes.push(code);
      return it;
    }
    function ulizaJina(code, isPhone, done) {
      zimaKamera();
      var m = $("sk_list");
      m.innerHTML = '<div class="it"><b>Bidhaa mpya</b><br><small>' + esc(code) + '</small><div style="display:flex;gap:6px;align-items:stretch"><input id="sk_name" autocomplete="off" placeholder="Jina la bidhaa (mfano Tecno 101 64GB)" style="flex:1;min-width:0"><button type="button" id="sk_jpiga" aria-label="Piga picha ya bidhaa" style="font-size:24px;padding:0 14px">📷</button></div><input type="file" id="sk_jfile" accept="image/*" capture="environment" hidden><img id="sk_jimg" alt="" hidden style="display:none;width:100%;max-height:260px;object-fit:contain;border-radius:12px;margin:8px 0;background:#000"><div id="sk_jhali" style="font-weight:800;font-size:13px;margin:4px 0"></div><div id="sk_pend" style="max-height:220px;overflow:auto"></div><div class="r"><button type="button" id="sk_ok">Sawa</button><button type="button" id="sk_no">Acha</button></div></div>';
      function pendekeza() {
        var q = jinaK($("sk_name").value);
        $("sk_pend").innerHTML = majina(isPhone).filter(function (n) { return jinaK(n).indexOf(q) !== -1; }).slice(0, 30).map(function (n) { return '<button type="button" class="kc" data-j="' + esc(n) + '">' + esc(n) + "</button>"; }).join("");
      }
      $("sk_name").oninput = pendekeza; pendekeza();
      /* picha ya bidhaa: inaonyeshwa ili uhakiki, na AI inasoma jina (kama imewashwa) */
      $("sk_jpiga").onclick = function () { $("sk_jfile").click(); };
      $("sk_jfile").onchange = function () {
        var f = this.files[0], hali = $("sk_jhali"); this.value = "";
        if (!f || !/^image\//.test(f.type)) return;
        hali.textContent = "📖 Inasoma jina kwenye picha...";
        pichaNdogo(f, 1600, 0.85).then(function (url) {
          if ($("sk_jhali") !== hali) return;
          var img = $("sk_jimg"); img.src = url; img.hidden = false; img.style.display = "block";
          function sikusoma() { if ($("sk_jhali") === hali) hali.textContent = "Sikuweza kusoma jina. Angalia picha, kisha andika jina."; }
          if (!B.fn) return sikusoma();
          return B.fn("soma-jina", { data: String(url).split(",")[1] }).then(function (r) {
            if ($("sk_jhali") !== hali) return;
            var n = r && r.data && String(r.data.jina || "").trim();
            if (!n) return sikusoma();
            var lipo = rasmi(n, isPhone);
            $("sk_name").value = lipo; pendekeza();
            hali.textContent = "✅ Imesoma: " + n + ". Hakiki, kisha gusa Sawa.";
          }, sikusoma);
        }).catch(function () { hali.textContent = "Picha haisomeki. Piga tena."; });
      };
      $("sk_pend").onclick = function (e) { var t = e.target.closest("[data-j]"); if (t) return rudi(t.getAttribute("data-j")); if (e.target.closest("[data-jipya]")) rudi($("sk_name").value.trim()); };
      $("sk_name").focus(); lia(false);
      function rudi(n) {
        if (n) { n = rasmi(n, isPhone); kumbuka(n, isPhone); }
        if (n && isPhone) fungaAina(n);   /* jina linaandikwa mara moja tu: aina inafungwa */
        asking = false; chora(); washaKamera(soma, simu); if (n) done(n);
      }
      asking = true;
      $("sk_ok").onclick = function () {
        var n = $("sk_name").value.trim(); if (!n) return;
        var yote = majina(isPhone), sawa = yote.some(function (x) { return jinaK(x) === jinaK(n); });
        var karibu = sawa ? [] : yanayofanana(n, yote);
        if (!karibu.length) { rudi(n); return; }
        lia(false);
        $("sk_pend").innerHTML = '<div style="background:#b91c1c;border-radius:10px;padding:10px;margin:8px 0;font-weight:900">⚠️ Kagua kwa makini! Je, unamaanisha mojawapo ya haya?</div>' +
          karibu.map(function (x) { return '<button type="button" class="kc" data-j="' + esc(x) + '">' + esc(x) + "<small>Gusa kama ndilo hili</small></button>"; }).join("") +
          '<button type="button" class="kc" data-jipya="1" style="background:#fff;border-color:#fff">➕ Hapana, ni jipya: ' + esc(n) + "</button>";
        $("sk_pend").scrollTop = 0; $("sk_pend").style.maxHeight = "none"; $("sk_pend").scrollIntoView({ block: "center" });
      };
      $("sk_no").onclick = function () { rudi(""); };
    }
    var asking = false;
    function fungaAina(n) {
      var sel = $("sk_lock"); if (!sel) return;
      if (!Array.prototype.some.call(sel.options, function (o) { return o.value === n; })) sel.add(new Option(n, n));
      sel.value = n; lock = n; d.aina = n; hifadhiRasimu();
    }
    var juzi = "";
    /* idadi iliyoandikwa: inahesabu aina iliyochaguliwa (au zote kama hakuna) */
    function zilizohesabiwa() { return d.items.reduce(function (a, i) { return a + (i.phone && (!lock || low(i.name) === low(lock)) ? i.imeis.length : 0); }, 0); }
    function zimebaki() { var l = Number(d.lengo) || 0; return l ? Math.max(0, l - zilizohesabiwa()) : Infinity; }
    function imetimia() { lia(false); ujumbe("Idadi imetimia: " + d.lengo + ". Gusa Hifadhi chini, au ongeza idadi juu.", false); }
    function kagua(entry) {   /* ukiskani tu: uliza mfumo mzima (database); ikiwepo inatolewa papo hapo */
      var skriniHii = $("sk");
      if (!pokea || !B.rpc) return;
      sehemu(entry).forEach(function (c) {
        B.rpc("owner_imei", { p_imei: c }).then(function (r) {
          var x = r && r.data;
          if (!x || !(list(x.ipo).length || x.imeuzwa) || $("sk") !== skriniHii) return;
          var toa = false;
          d.items.forEach(function (it) { it.imeis = it.imeis.filter(function (e) { var ndiyo = sehemu(e).indexOf(c) !== -1; if (ndiyo) toa = true; return !ndiyo; }); });
          if (!toa) return;
          d.items = d.items.filter(function (i) { return !i.phone || i.imeis.length; });
          hifadhiRasimu(); chora(); lia(false);
          ujumbe("❌ IMEI tayari ipo (" + (list(x.ipo).map(function (i) { return i.kwa; }).join(", ") || "imeshauzwa") + "), imeondolewa: " + c, false);
        }, function () {});   /* hakuna mtandao: ukaguzi wa simu hii na wa database vinabaki */
      });
    }
    function ongezaSimu(entry, name) { if (!zimebaki()) { imetimia(); return; } kundi(name, true).imeis.unshift(entry); kagua(entry); juzi = name; hifadhiRasimu(); chora(); lia(true); ujumbe(zimebaki() ? "✅ " + name + (d.lengo ? " · zimebaki " + zimebaki() : "") : "✅ Zimetimia " + d.lengo + ". Gusa Hifadhi chini.", true); }
    function soma(code) {
      if (asking) return;
      if (simu) {
        if (!imeiSahihi(code)) { lia(false); ujumbe("Si IMEI (tarakimu 15 sahihi): " + code, false); return; }
        if (code === nusu || imeiImesajiliwa(code) || d.items.some(function (i) { return i.imeis.some(function (e) { return sehemu(e).indexOf(code) !== -1; }); })) { lia(false); ujumbe("IMEI hii tayari ipo: " + code, false); return; }
        if (pair && !nusu) { nusu = code; lia(true); ujumbe("IMEI 1 sawa. Sasa skani IMEI 2 ya boksi hilohilo.", true); return; }
        var entry = nusu ? nusu + "/" + code : code; nusu = "";
        var name = lock || ainaKwaTac(sehemu(entry)[0]);
        if (!name) { var t = sehemu(entry)[0].slice(0, 8), jr = d.items.filter(function (i) { return i.imeis.some(function (e) { return e.slice(0, 8) === t; }); }); if (jr.length === 1) name = jr[0].name; }
        if (name) ongezaSimu(entry, name); else ulizaJina(entry, true, function (n) { ongezaSimu(entry, n); });
      } else {
        if (imeiSahihi(code)) { lia(false); ujumbe("Hiyo ni IMEI ya simu. Funga, kisha fungua skana ya simu.", false); return; }
        var known = d.items.filter(function (i) { return !i.phone && i.codes.indexOf(code) !== -1; })[0] || bidhaaKwaCode(code, list(B.state().prods));
        var add = function (n) { var it = kundi(n, false, code); it.qty++; juzi = n; hifadhiRasimu(); chora(); lia(true); ujumbe("✅ " + n + ": " + it.qty, true); };
        if (lock || known) add(lock || known.name); else ulizaJina(code, false, add);
      }
    }
    function chora() {
      var jumla = 0;
      $("sk_list").innerHTML = d.items.map(function (it, i) {
        var n = it.phone ? it.imeis.length : it.qty; jumla += n;
        return '<div class="it"><div class="top"><span><b>' + esc(it.name) + '</b></span>' + (it.phone ? '<span><b>' + n + ' pc</b></span>' : '') + '</div>' +
          (it.phone ? '<div class="sk-imei">' + it.imeis.slice().reverse().map(function (e, j) { return '<div><i>' + (j + 1) + '</i><span>' + esc(e).replace(/\//g, "<br>") + '</span><em>✅</em></div>'; }).join("") + '</div>' : '<small>Idadi</small><input type="number" inputmode="numeric" min="0" data-f="qty" data-i="' + i + '" value="' + n + '">') +
          '<div class="r" style="flex-wrap:nowrap"><input type="number" inputmode="numeric" data-f="buy" data-i="' + i + '" value="' + esc(it.buy) + '" placeholder="Bei ya kununua"><input type="number" inputmode="numeric" data-f="sell" data-i="' + i + '" value="' + esc(it.sell) + '" placeholder="Bei ya kuuza"></div>' +
          '<div class="r">' + (it.phone ? '<button type="button" data-undo="' + i + '">↶ Futa ya mwisho</button>' : '') + '<button type="button" data-del="' + i + '">🗑 Ondoa</button></div></div>';
      }).join("") + (d.items.length ? '<button type="button" class="big" id="sk_save">✅ Hifadhi (' + jumla + ' pc)</button>' : "");
      var s = $("sk_save"); if (s) s.onclick = thibitisha;
      Array.prototype.forEach.call($("sk_list").querySelectorAll(".sk-imei"), function (b) { b.scrollTop = b.scrollHeight; });   /* ya mwisho ionekane */
      hesabuJuu(jumla);
    }
    /* kaunta kubwa juu ya kamera: inapanda kila skani, inaonekana bila kushusha ukurasa */
    function hesabuJuu(jumla) {
      var h = $("sk_hesabu"); if (!h) return;
      if (!document.getElementById("sk_hes_st")) {
        var st = document.createElement("style"); st.id = "sk_hes_st";
        st.textContent = "#sk_hesabu{position:sticky;top:0;z-index:5;margin:8px 0;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,#0f172a,#0e47a1);border:2px solid #ffa50f;color:#fff;display:flex;align-items:center;gap:14px}" +
          "#sk_hesabu b{font-size:52px;line-height:1;color:#fbbf24;min-width:70px;text-align:center}#sk_hesabu span{min-width:0;font-weight:900;font-size:13px}#sk_hesabu small{display:block;font-weight:700;font-size:12px;color:#cbd5e1;margin-top:3px;overflow-wrap:anywhere}" +
          "#sk_hesabu.piga{animation:skpiga .7s ease-out}@keyframes skpiga{0%{background:#15803d;transform:scale(1.04)}100%{transform:scale(1)}}";
        document.head.appendChild(st);
      }
      var kabla = Number(h.getAttribute("data-n") || 0);
      var aina = d.items.map(function (it) { return esc(it.name) + ": " + (it.phone ? it.imeis.length : Number(it.qty) || 0); }).join(" • ");
      h.setAttribute("data-n", jumla);
      h.innerHTML = '<b>' + (simu && Number(d.lengo) ? zilizohesabiwa() + '<i style="font-style:normal;font-size:24px;color:#fff">/' + Number(d.lengo) + '</i>' : jumla) + '</b><span>PC ZIMESKANIWA' + (juzi ? '<small>Ya mwisho: ✅ ' + esc(juzi) + '</small>' : "") + (aina ? '<small>' + aina + '</small>' : "") + '</span>';
      if (jumla > kabla && juzi) { h.classList.remove("piga"); void h.offsetWidth; h.classList.add("piga"); }
    }
    var armed = 0;
    function thibitisha() {
      if (nusu) { ujumbe("Kuna IMEI 1 inasubiri IMEI 2.", false); return; }
      var jumla = d.items.reduce(function (a, i) { return a + (i.phone ? i.imeis.length : Number(i.qty) || 0); }, 0);
      if (!jumla) return;
      if (pokea) {
        if (String(d.sup || "").trim().length < 2) { ujumbe("Andika jina la msambazaji (juu).", false); $("sk_sup").focus(); return; }
        if (!String(d.inv || "").trim()) { ujumbe("Andika namba ya ankara / risiti ya msambazaji.", false); $("sk_inv").focus(); return; }
        var bila = d.items.filter(function (i) { return (i.phone ? i.imeis.length : Number(i.qty) || 0) > 0 && !(Number(i.buy) > 0 && Number(i.sell) > 0); })[0];
        if (bila) { ujumbe("Weka bei ya kununua na ya kuuza: " + bila.name, false); return; }
        var rudia = hati().filter(function (g) { return low(g.supplier) === low(d.sup) && low(g.invoice) === low(d.inv); })[0];
        if (rudia && d.ruhusa !== low(d.sup) + "|" + low(d.inv)) { d.ruhusa = low(d.sup) + "|" + low(d.inv); ujumbe("Ankara hii tayari imepokelewa (" + rudia.no + "). Kama ni mzigo mwingine, gusa tena Thibitisha.", false); return; }
      }
      var btn = $("sk_save"); btn.disabled = true; btn.textContent = "Inahifadhi...";
      try {
      var st = B.state(), now = new Date().toISOString();
      d.items.forEach(function (it) {
        var n = it.phone ? it.imeis.length : Number(it.qty) || 0; if (n < 1) return;
        if (it.phone) B.registerModel(it.name);
        var p = list(st.prods).filter(function (p) {
          return B.isPhone(p) === it.phone && jinaK(p.name) === jinaK(it.name) && (staff ? low(p.assigned_emp_id) === low(owner) : String(p.branch_id) === String(owner) && !p.assigned_emp_id && !p.assigned_supplier_id);
        })[0];
        if (!p) {
          p = { id: B.uid("prd"), branch_id: staff ? ((x && x.branch_id) || B.hq) : owner, category: it.phone ? "Simu" : "Accessories", name: it.name, sku: it.codes[0] || "", stock_qty: 0, buy_price: 0, sell_price: 0, created_at: now };
          if (staff) p.assigned_emp_id = owner;
          st.prods.push(p);
        }
        p.stock_qty = Number(p.stock_qty || 0) + n;
        if (Number(it.buy) > 0) p.buy_price = Number(it.buy);
        if (Number(it.sell) > 0) p.sell_price = Number(it.sell);
        if (it.phone) p.scanned_imeis = list(p.scanned_imeis).concat(it.imeis);
        else if (it.codes.length) { p.barcodes = list(p.barcodes).concat(it.codes.filter(function (c) { return list(p.barcodes).indexOf(c) === -1; })); if (!p.sku) p.sku = it.codes[0]; }
        p.updated_at = now;
      });
      var grn = null;
      if (pokea) {
        var siku = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10).replace(/-/g, "");
        var items = d.items.map(function (it) {
          return { name: it.name, phone: !!it.phone, qty: it.phone ? it.imeis.length : Number(it.qty) || 0, buy: Number(it.buy) || 0, sell: Number(it.sell) || 0, imeis: it.imeis.slice(), codes: it.codes.slice() };
        }).filter(function (i) { return i.qty > 0; });
        grn = { id: B.uid("grn"), no: "GRN-" + siku + "-" + ("00" + (hati().filter(function (g) { return String(g.no).indexOf(siku) > 0; }).length + 1)).slice(-3),
          shop_id: owner, shop_name: x ? x.name : "HQ", supplier: String(d.sup).trim(), invoice: String(d.inv).trim(), items: items, total_qty: jumla,
          total_cost: items.reduce(function (a, i) { return a + i.qty * i.buy; }, 0), received_by: (B.who && B.who()) || "HQ", created_at: now };
        st.stockReceipts = hati().concat([grn]);
      }
      try { localStorage.removeItem(KEY); } catch (e) {}
      B.save(); funga();   /* rudi mwanzo; hati ipo kwenye "zilizopokelewa" */
      tangaza("✅ Simu/bidhaa " + jumla + " zimehifadhiwa " + (x ? x.name : "HQ") + (grn ? " · " + grn.no : ""));
      B.refresh();
      } catch (e) {
        if (window.tonHitilafu) window.tonHitilafu(e, "skana_hifadhi");
        if ($("sk")) { btn.disabled = false; btn.textContent = "Jaribu tena"; ujumbe("Imeshindikana kuhifadhi: " + (e && e.message || e), false); }
      }
    }
    var wasambazaji = {}; list(B.state().suppliers).forEach(function (w) { wasambazaji[w.name] = 1; }); hati().forEach(function (g) { wasambazaji[g.supplier] = 1; });
    skrini((pokea ? "📥 Pokea " : "") + (simu ? "📱 Simu" : "🎧 Accessory") + " → " + (x ? x.name : "HQ") + " · T27",
      (pokea ? '<div class="r" style="flex-wrap:nowrap"><input id="sk_sup" list="sk_sups" placeholder="Msambazaji" value="' + esc(d.sup || "") + '" style="flex:1 1 0;min-width:0">' + (ghala ? '<button type="button" id="sk_rpiga" title="Piga picha ya risiti">📷</button><button type="button" id="sk_rchagua" title="Chagua ankara au risiti">📎</button><input type="file" id="sk_fpiga" accept="image/*" capture="environment" hidden><input type="file" id="sk_fchagua" accept="image/*,application/pdf" hidden>' : "") + '<input id="sk_inv" style="flex:1 1 0;min-width:0" placeholder="Namba ya ankara" value="' + esc(d.inv || "") + '"></div>' + '<datalist id="sk_sups">' +
        Object.keys(wasambazaji).map(function (n) { return '<option value="' + esc(n) + '">'; }).join("") + '</datalist>' : "") +
      '<select id="sk_lock"><option value="">Aina: itambuliwe yenyewe</option><option value="__mpya__">➕ Andika jina jipya</option>' + majina(simu).map(function (n) { return '<option>' + esc(n) + '</option>'; }).join("") + '</select>' +
      (simu ? '<div class="r"><input id="sk_lengo" type="number" inputmode="numeric" min="1" placeholder="Unataka kuskani simu ngapi?" value="' + esc(d.lengo || "") + '"></div>' : "") +
      '<div id="sk_hesabu"></div>' +
      (simu ? (window.BarcodeDetector ? '<small>Pitisha simu mbele ya kamera: kila moja ikisomwa inalia. IMEI zote mbili ni simu moja.</small>' :
        '<div class="r"><button type="button" id="sk_pair">Skani IMEI zote 2: HAPANA</button></div><small>Kama ni HAPANA, skani IMEI 1 tu ya kila boksi.</small>') : ""), soma, simu);
    $("sk_lock").onchange = function () {
      if (this.value === "__mpya__") {
        this.value = lock;
        ulizaJina("➕ Jina jipya", simu, function (n) { fungaAina(n); chora(); ujumbe("✅ Jina limehifadhiwa: " + n, true); });
        return;
      }
      lock = this.value; d.aina = lock; hifadhiRasimu(); chora();
    };
    d.items.forEach(function (it) { kumbuka(it.name, it.phone); });   /* majina yaliyo kwenye rasimu yasipotee */
    if (d.aina) { $("sk_lock").value = d.aina; lock = $("sk_lock").value; }
    if (ghala) {
      var gh = document.createElement("button"); gh.type = "button"; gh.id = "sk_ghairi"; gh.textContent = "✖ Ghairi";
      $("sk_stop").parentNode.insertBefore(gh, $("sk_torch"));
      var tayari = 0;
      $("sk_ghairi").onclick = function () {
        if (d.items.length && Date.now() - tayari > 5000) { tayari = Date.now(); this.textContent = "Gusa tena kufuta zote"; return; }
        try { localStorage.removeItem(KEY); } catch (e) {}
        funga();
      };
    }
    /* risiti / ankara: AI inasoma na kujaza msambazaji, namba na bei ya kununua */
    if ($("sk_rpiga")) {
      var rudisha_kamera = function () { if (!cam && !asking && $("sk_rpiga") && !$("sk_stop").getAttribute("data-off")) washaKamera(soma, simu); };
      [["sk_rpiga", "sk_fpiga"], ["sk_rchagua", "sk_fchagua"]].forEach(function (x) {
        $(x[0]).onclick = function () { zimaKamera(); window.addEventListener("focus", function () { setTimeout(rudisha_kamera, 800); }, { once: true }); $(x[1]).click(); };
        $(x[1]).onchange = function () { var f = this.files[0]; this.value = ""; rudisha_kamera(); if (f) somaRisiti(f); };
      });
    }
    function somaRisiti(f) {
      var pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name), box = $("sk_msg");
      if (!pdf && !/^image\//.test(f.type)) { ujumbe("Chagua picha au PDF.", false); return; }
      if (pdf && f.size > 8e6) { ujumbe("PDF ni kubwa mno.", false); return; }
      ujumbe("📖 Inasoma risiti... subiri kidogo.", true);
      var hapa = function () { return $("sk_msg") === box; };
      function jaza(v) {
        var jazwa = [];
        [["sup", v.supplier, "msambazaji"], ["inv", v.ankara, "ankara"]].forEach(function (x) {
          var t = String(x[1] || "").trim().slice(0, 100); if (!t) return;
          d[x[0]] = t; $("sk_" + x[0]).value = t; jazwa.push(x[2]);
        });
        var rows = list(v.items), bei = 0;
        if (!v.sarafu || v.sarafu === "TZS") d.items.forEach(function (it) {
          var m = rows.filter(function (x) { var a = low(x.jina), b = low(it.name); return a && (a.indexOf(b) !== -1 || b.indexOf(a) !== -1); })[0];
          if (!m && d.items.length === 1 && rows.length === 1) m = rows[0];
          var n = m ? Number(String(m.bei).replace(/,/g, "")) : 0;
          if (n > 0) { it.buy = n; d.bei = d.bei || {}; d.bei[low(it.name)] = n; bei++; }
        });
        if (bei) jazwa.push("bei ya kununua");
        hifadhiRasimu(); chora(); lia(!!jazwa.length);
        var kosa = [!d.sup && "msambazaji", !d.inv && "namba ya ankara"].filter(Boolean);
        ujumbe(jazwa.length ? "✅ Imejaza: " + jazwa.join(", ") + ". Hakiki." + (kosa.length ? " Jaza mwenyewe: " + kosa.join(", ") + "." : "") : "Sikuweza kusoma jina wala namba. Piga picha iliyo wazi, au jaza mwenyewe.", !!jazwa.length);
      }
      function ndaniYaSimu() {   /* bila key na bila malipo: simu yenyewe inasoma */
        if (!hapa()) return;
        ujumbe("📖 Simu inasoma risiti... (mara ya kwanza inachukua muda, usifunge)", true);
        maendeleo = function (m) { if (hapa() && m && m.status === "recognizing text") ujumbe("📖 Inasoma " + Math.round((m.progress || 0) * 100) + "%", true); };
        var kazi = pdf ? f.arrayBuffer().then(somaPdf) : pichaNdogo(f, 2200, 0.95).then(somaPicha);
        kazi.then(function (t) {
          if (!hapa()) return;
          var v = vichwaVyaRisiti(t), c = changanuaMaandishi(t); v.items = c.items; v.sarafu = c.sarafu; jaza(v);
        }).catch(function () { if (hapa()) ujumbe("Imeshindikana kusoma. Angalia mtandao, au jaza mwenyewe.", false); });
      }
      if (pdf && f.size > 4e6) { ndaniYaSimu(); return; }
      var pata = pdf ? new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(f); }) : pichaNdogo(f, 2200, 0.9);
      pata.then(function (url) { return B.fn("soma-invoice", { aina: pdf ? "application/pdf" : "image/jpeg", data: String(url).split(",")[1] }); }).then(function (r) {
        if (!hapa()) return;
        var v = r && r.data && r.data.invoice;
        if (v) jaza(v); else ndaniYaSimu();   /* AI haijawashwa au imekataa */
      }, ndaniYaSimu);
    }
    if ($("sk_lengo")) $("sk_lengo").oninput = function () { d.lengo = Math.max(0, parseInt(this.value, 10) || 0) || ""; hifadhiRasimu(); chora(); };
    if (pokea) ["sup", "inv"].forEach(function (f) { $("sk_" + f).oninput = function () { d[f] = this.value; hifadhiRasimu(); }; });
    if (pokea) $("sk_inv").onfocus = function () { this.select(); };   /* ukiandika, namba ya zamani inafutika */
    if ($("sk_pair")) $("sk_pair").onclick = function () { pair = !pair; nusu = ""; this.textContent = "Skani IMEI zote 2: " + (pair ? "NDIYO" : "HAPANA"); this.className = pair ? "on" : ""; };
    if (simu) kikundi = function (codes) {
      if (asking) return;
      var wapya = [], yake = null;
      if (codes.some(imeiImesajiliwa)) { lia(false); ujumbe("Simu hii tayari ipo kwenye mfumo: " + codes.filter(imeiImesajiliwa)[0], false); return; }   /* IMEI moja ikiwepo, boksi zima linakataliwa */
      codes.forEach(function (c) {
        var found = false;
        d.items.forEach(function (it) { it.imeis.forEach(function (e, j) { if (sehemu(e).indexOf(c) !== -1) { yake = { it: it, j: j }; found = true; } }); });
        if (!found && !imeiImesajiliwa(c)) wapya.push(c);
      });
      if (!wapya.length) { lia(false); ujumbe("Simu hii tayari ipo.", false); return; }
      if (yake) {   /* IMEI 2 imeonekana baadaye: iunge kwenye simu ileile, usiongeze idadi */
        if (sehemu(yake.it.imeis[yake.j]).length < 2) { yake.it.imeis[yake.j] += "/" + wapya[0]; hifadhiRasimu(); chora(); ujumbe("IMEI 2 imeunganishwa.", true); kagua(wapya[0]); }
        return;
      }
      var entry = wapya.join("/"), name = lock || ainaKwaTac(wapya[0]);
      if (!name) { var t = wapya[0].slice(0, 8), jr = d.items.filter(function (i) { return i.imeis.some(function (e) { return e.slice(0, 8) === t; }); }); if (jr.length === 1) name = jr[0].name; }
      if (name) ongezaSimu(entry, name); else ulizaJina(entry, true, function (n) { ongezaSimu(entry, n); });
    };
    if (simu && window.BarcodeDetector) { kikundi.pita = true; $("sk_kata").style.maxHeight = "180px"; }
    $("sk_list").oninput = function (e) { var t = e.target; if (!t.dataset.f) return; d.items[t.dataset.i][t.dataset.f] = t.value; hifadhiRasimu(); };
    $("sk_list").onclick = function (e) {
      var t = e.target, ds = t.dataset || {};
      if (ds.undo != null) { d.items[ds.undo].imeis.shift(); if (!d.items[ds.undo].imeis.length) d.items.splice(ds.undo, 1); }
      else if (ds.del != null) d.items.splice(ds.del, 1); else return;
      hifadhiRasimu(); chora();
    };
    chora();
  }

  /* =================== HATI ZA KUPOKEA MZIGO (GRN) =================== */
  function hati() { return list(B.state().stockReceipts); }
  function tzs(n) { return "TSh " + Number(n || 0).toLocaleString("en-US"); }
  function lini(t) { return new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Dar_es_Salaam", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function dirisha(title, html) {
    funga();
    var s = document.createElement("div"); s.id = "sk";
    s.innerHTML = '<div class="top"><b>' + esc(title) + '</b><button type="button" id="sk_x">✕ Funga</button></div>' + html;
    document.body.appendChild(s); $("sk_x").onclick = funga; return s;
  }
  function onyeshaHati(g) {
    var s = dirisha("🧾 Hati ya Kupokea Mzigo", '<div id="sk_doc"><h3>TON PHONE ACCESSORIES</h3><div><b>' + esc(g.no) + '</b> · ' + esc(lini(g.created_at)) + '</div>' +
      '<div>Duka: <b>' + esc(g.shop_name) + '</b></div><div>Msambazaji: <b>' + esc(g.supplier) + '</b></div><div>Ankara: <b>' + esc(g.invoice) + '</b></div><div>Aliyepokea: <b>' + esc(g.received_by) + '</b></div><hr>' +
      list(g.items).map(function (i) { return '<div class="ln"><b>' + esc(i.name) + '</b> × ' + i.qty + ' @ ' + tzs(i.buy) + ' = <b>' + tzs(i.qty * i.buy) + '</b>' + (i.phone ? '<br><small>' + i.imeis.map(esc).join("<br>") + '</small>' : "") + '</div>'; }).join("") +
      '<hr><div>Jumla: <b>' + g.total_qty + ' pc</b></div><div>Gharama: <b>' + tzs(g.total_cost) + '</b></div><p>Saini ya aliyeleta: ______________</p><p>Saini ya aliyepokea: ______________</p></div>' +
      '<div class="r"><button type="button" id="sk_print">🖨️ Chapisha</button><button type="button" id="sk_hist">📚 Historia</button></div>');
    $("sk_print").onclick = function () { window.print(); };
    $("sk_hist").onclick = function () { historia(ainaYa(g.items, function (i) { return !!i.phone; })); };
    s.scrollTop = 0;
  }
  function historia(k) {
    var all = hati().slice().reverse().filter(function (g) { return k === undefined || list(g.items).some(function (i) { return !!i.phone === k; }); });
    dirisha("📚 Mizigo Iliyopokelewa" + jinaAina(k), '<input id="sk_find" placeholder="🔎 Tafuta: GRN, msambazaji, ankara au IMEI"><div id="sk_h"></div>');
    function chora() {
      var q = low($("sk_find").value), rows = all.filter(function (g) { return !q || low(JSON.stringify([g.no, g.supplier, g.invoice, g.shop_name, g.items])).indexOf(q) !== -1; }).slice(0, 50);
      $("sk_h").innerHTML = rows.map(function (g) { return '<div class="it" data-g="' + esc(g.id) + '"><b>' + esc(g.no) + '</b> · ' + g.total_qty + ' pc<br><small>' + esc(g.supplier) + ' · ankara ' + esc(g.invoice) + ' · ' + esc(g.shop_name) + '<br>' + esc(lini(g.created_at)) + ' · ' + tzs(g.total_cost) + '</small></div>'; }).join("") || '<div class="it">Hakuna mzigo uliopokelewa bado.</div>';
    }
    $("sk_find").oninput = chora;
    $("sk_h").onclick = function (e) { var t = e.target.closest("[data-g]"); if (t) onyeshaHati(all.filter(function (g) { return g.id === t.dataset.g; })[0]); };
    chora();
  }
  css.textContent += "#sk_doc{background:#fff;color:#000;border-radius:12px;padding:14px;font-size:13px;line-height:1.6;max-width:420px;margin:0 auto}#sk_doc h3{margin:0;text-align:center}#sk_doc b{color:#000!important}#sk_doc .ln{border-bottom:1px dashed #999;padding:5px 0}" +
    "@media print{body>*:not(#sk){display:none!important}body{background:#fff!important}#sk{position:static!important;overflow:visible!important;background:#fff!important;padding:0!important}#sk .top,#sk .r{display:none!important}#sk_doc{max-width:none;padding:0}}";

  /* =================== KABIDHI MZIGO: GHALA KUU -> WAKALA / DUKA / MSAMBAZAJI =================== */
  var AINA = { wakala: ["Wakala wa mauzo", "emps"], duka: ["Muuza duka", "branches"], msambazaji: ["Msambazaji", "suppliers"] };
  var HALI = { inasubiri: "⏳ Inasubiri kuthibitishwa", imepokelewa: "✅ Imepokelewa", ina_tofauti: "⚠️ Ina tofauti" };
  function ghalani() { return list(B.state().prods).filter(function (p) { return p.branch_id === B.hq && !p.assigned_emp_id && !p.assigned_supplier_id && Number(p.stock_qty) > 0; }); }
  function kabidhi(kund, wakala, ainaYake) {
    var aina = ainaYake || "wakala", nani = "", chag = {};   /* chag[prod_id] = {imeis:[], qty:0} */
    skrini("📤 Kabidhi" + (kund === undefined ? " Mzigo" : jinaAina(kund)) + " · T27", '<div id="sk_chagua"></div>', soma, kund !== false);
    var kundiWazi = "", tafuta = "";
    function wa(g) { return list(B.state()[AINA[g][1]]).filter(function (e) { return e.id !== B.hq && !e.is_hq; }); }
    function watu() {   /* vitufe vya makundi, jedwali la majina linalo-scroll, au kuandika jina */
      var mtu = nani && wa(aina).filter(function (e) { return String(e.id) === nani; })[0];
      $("sk_chagua").innerHTML = mtu ? '<button type="button" class="kc" data-badili="1">✅ ' + esc(mtu.name) + "<small>" + AINA[aina][0] + " · gusa kubadilisha</small></button>"
        : '<div class="kk">' + Object.keys(AINA).map(function (g) { return '<button type="button" data-g="' + g + '"' + (kundiWazi === g ? ' class="on"' : "") + ">" + AINA[g][0] + "<br><span>" + wa(g).length + "</span></button>"; }).join("") +
          '</div><input id="sk_tafuta" type="search" autocomplete="off" placeholder="🔎 Andika jina" value="' + esc(tafuta) + '"><div id="sk_watu"></div>';
      orodha();
    }
    function orodha() {
      var box = $("sk_watu"); if (!box) return;
      var q = low(tafuta), makundi = q ? Object.keys(AINA) : kundiWazi ? [kundiWazi] : [];
      var rows = makundi.map(function (g) {
        return wa(g).filter(function (e) { return !q || low(e.name).indexOf(q) !== -1; }).map(function (e) { return '<button type="button" data-v="' + g + "|" + esc(e.id) + '">' + esc(e.name) + "<small>" + AINA[g][0] + "</small></button>"; }).join("");
      }).join("");
      box.innerHTML = rows || (makundi.length ? '<div class="it">Hakuna jina hapa.</div>' : "");
    }
    function mchague(v) { var m = v.indexOf("|"); aina = v.slice(0, m); nani = v.slice(m + 1); tafuta = ""; watu(); }
    function idadi(p) { var c = chag[p.id]; return c ? c.imeis.length + (Number(c.qty) || 0) : 0; }
    function chukua(p) { return chag[p.id] || (chag[p.id] = { imeis: [], qty: 0 }); }
    function soma(code, codes) {
      codes = codes || [code];
      var p = null, simuHii = null;   /* simu moja = IMEI zake zote mbili */
      if (kund !== false) ghalani().some(function (x) {
        return list(x.scanned_imeis).some(function (e) {
          var yake = codes.filter(function (k) { return sehemu(e).indexOf(k) !== -1; })[0];
          if (yake) { p = x; simuHii = e; code = yake; }
          return !!yake;
        });
      });
      if (p) {
        var c = chukua(p);
        if (c.imeis.some(function (i) { return sehemu(simuHii).indexOf(i) !== -1; })) { lia(false); ujumbe("Tayari umeiweka: " + code, false); return; }
        c.imeis.push(code); lia(true); ujumbe("✅ " + p.name + ": " + idadi(p), true); return chora();
      }
      var a = kund === true ? null : bidhaaKwaCode(code, ghalani().filter(function (p) { return !B.isPhone(p); }));
      if (a) { var k = chukua(a); if (k.qty >= Number(a.stock_qty)) { lia(false); ujumbe("Hakuna zaidi ghalani: " + a.name, false); return; } k.qty++; lia(true); ujumbe("✅ " + a.name + ": " + k.qty, true); return chora(); }
      lia(false); ujumbe("Haipo ghala kuu: " + code, false);
    }
    function chora() {
      var rows = ghalani().filter(function (p) { return kund === undefined || B.isPhone(p) === kund; }), jumla = rows.reduce(function (t, p) { return t + idadi(p); }, 0);
      $("sk_list").innerHTML = (rows.length ? rows.map(function (p) {
        var imei = list(p.scanned_imeis).length, c = chag[p.id];
        return '<div class="it"><div class="top"><span><b>' + esc(p.name) + '</b></span><span>ghalani ' + p.stock_qty + "</span></div>" +
          (imei ? "<small>" + (c && c.imeis.length ? c.imeis.map(esc).join("<br>") : "Skani IMEI za anazochukua") + "</small><div><b>" + idadi(p) + " pc</b></div>"
            : '<small>Idadi anayochukua</small><input type="number" inputmode="numeric" min="0" max="' + p.stock_qty + '" data-p="' + esc(p.id) + '" value="' + (c && c.qty || "") + '">') +
          (idadi(p) ? '<div class="r"><button type="button" data-x="' + esc(p.id) + '">🗑 Ondoa</button></div>' : "") + "</div>";
      }).join("") + '<button type="button" class="big" id="sk_save">📤 Kabidhi (' + jumla + " pc)</button>"
        : '<div class="it">Ghala Kuu halina stoku ya aina hii. Pokea mzigo kwanza.</div>');
      var b = $("sk_save"); if (b) b.onclick = tuma;
    }
    function tuma() {
      var btn = this, items = ghalani().filter(idadi).map(function (p) { var c = chag[p.id]; return c.imeis.length ? { prod_id: p.id, imeis: c.imeis } : { prod_id: p.id, qty: Number(c.qty) }; });
      if (!nani) { ujumbe("Chagua unayemkabidhi.", false); return; }
      if (!items.length) { ujumbe("Hujachagua mzigo.", false); return; }
      btn.disabled = true; btn.textContent = "Inakabidhi...";
      B.rpc("owner_kabidhi", { p_type: aina, p_to: nani, p_items: items }).then(function (r) {
        if (r.error || !r.data) { btn.disabled = false; btn.textContent = "📤 Jaribu tena"; ujumbe((r.error && r.error.message) || "Imeshindikana. Angalia mtandao.", false); return; }
        B.save(); hatiKabidhi(r.data); setTimeout(B.refresh, 2500);
      }, function () { btn.disabled = false; btn.textContent = "📤 Jaribu tena"; ujumbe("Hakuna mtandao. Angalia Makabidhiano kabla ya kurudia.", false); });
    }
    $("sk_chagua").onclick = function (e) {
      var t = e.target.closest("button"); if (!t) return;
      if (t.dataset.v) return mchague(t.dataset.v);
      if (t.dataset.g) { kundiWazi = kundiWazi === t.dataset.g ? "" : t.dataset.g; tafuta = ""; return watu(); }
      if (t.dataset.badili) { nani = ""; watu(); }
    };
    $("sk_chagua").oninput = function (e) { if (e.target.id === "sk_tafuta") { tafuta = e.target.value; orodha(); } };
    $("sk_chagua").onkeydown = function (e) { if (e.key !== "Enter") return; var b = document.querySelectorAll("#sk_watu button"); if (b.length === 1) mchague(b[0].dataset.v); e.target.blur(); };
    $("sk_list").onchange = function (e) { var t = e.target; if (!t.dataset.p) return; var p = ghalani().filter(function (p) { return p.id === t.dataset.p; })[0]; var v = Math.max(0, Math.min(Math.floor(Number(t.value) || 0), Number(p.stock_qty))); chukua(p).qty = v; chora(); };
    $("sk_list").onclick = function (e) { var t = e.target; if (t.dataset && t.dataset.x) { delete chag[t.dataset.x]; chora(); } };
    if (wakala) nani = wakala;   /* wakala aliyechaguliwa kwenye ukurasa wake */
    watu();
    chora();
    $("sk_kata").style.maxHeight = "180px";   /* kamera kubwa kama ya kupokea mzigo */
    if (kund !== false && window.BarcodeDetector) { kikundi = function (codes) { soma(codes[0], codes); }; kikundi.pita = true; }
  }
  function mistari(m) { return list(m.items).map(function (i) { return '<div class="ln"><b>' + esc(i.name) + "</b> × " + i.qty + (list(i.imeis).length ? "<br><small>" + i.imeis.map(esc).join("<br>") + "</small>" : "") + "</div>"; }).join(""); }
  function hatiKabidhi(m) {
    dirisha("🧾 Hati ya Makabidhiano", '<div id="sk_doc"><h3>TON PHONE ACCESSORIES</h3><div><b>' + esc(m.no) + "</b> · " + esc(lini(m.created_at)) + "</div><div>Kutoka: <b>Ghala Kuu (HQ)</b></div><div>Kwenda: <b>" + esc(m.to_name) + "</b> (" + esc(AINA[m.to_type][0]) + ")</div><div>Hali: <b>" + HALI[m.status] + "</b></div>" +
      (m.maelezo ? "<div>Maelezo: <b>" + esc(m.maelezo) + "</b></div>" : "") + "<hr>" + mistari(m) + "<hr><div>Jumla: <b>" + m.total_qty + ' pc</b></div><p>Saini ya aliyekabidhi: ______________</p><p>Saini ya aliyepokea: ______________</p></div><div class="r"><button type="button" id="sk_print">🖨️ Chapisha</button><button type="button" id="sk_hist">📋 Makabidhiano</button></div>' + (m.status === "ina_tofauti" ? '<button type="button" class="big" id="sk_rjs">↩️ Rudisha ghalani kutoka kwake</button>' : ""));
    if ($("sk_rjs")) $("sk_rjs").onclick = function () { rudisha(ainaYa(m.items, function (i) { return list(i.imeis).length > 0; }) !== false, m.to_type, m.to_id); };
    $("sk_print").onclick = function () { window.print(); };
    $("sk_hist").onclick = function () { makabidhiano(ainaYa(m.items, function (i) { return list(i.imeis).length > 0; })); };
  }
  function makabidhiano(k) {
    dirisha("📋 Makabidhiano" + jinaAina(k), '<div id="sk_h"><div class="it">Inafungua...</div></div>');
    B.rpc("owner_makabidhiano", {}).then(function (r) {
      if (!$("sk_h")) return;
      var all = list(r.data).filter(function (m) { return k === undefined || list(m.items).some(function (i) { return (list(i.imeis).length > 0) === k; }); });
      $("sk_h").innerHTML = r.error ? '<div class="it">Imeshindikana kufungua. Angalia mtandao.</div>' : all.map(function (m, i) { return '<div class="it" data-g="' + i + '"><b>' + esc(m.no) + "</b> · " + m.total_qty + " pc<br><small>" + esc(m.to_name) + " · " + esc(AINA[m.to_type][0]) + "<br>" + esc(lini(m.created_at)) + "</small><br>" + HALI[m.status] + "</div>"; }).join("") || '<div class="it">Bado hakuna makabidhiano.</div>';
      $("sk_h").onclick = function (e) { var t = e.target.closest("[data-g]"); if (t) hatiKabidhi(all[t.dataset.g]); };
    });
  }
  /* =================== RUDISHA GHALANI, HESABU YA STOKU, HISTORIA YA IMEI, MADAI =================== */
  var WENYE = { ghala: ["Ghala Kuu", null], wakala: AINA.wakala, duka: AINA.duka, msambazaji: AINA.msambazaji };
  function yake(p, type, id) {
    if (type === "wakala") return p.assigned_emp_id === id;
    if (type === "msambazaji") return p.assigned_supplier_id === id;
    return p.branch_id === id && !p.assigned_emp_id && !p.assigned_supplier_id;
  }
  function chaguaMtu(ghala) {
    return '<div class="r" style="flex-wrap:nowrap"><select id="sk_aina">' + Object.keys(WENYE).filter(function (k) { return ghala || k !== "ghala"; }).map(function (k) { return '<option value="' + k + '">' + WENYE[k][0] + "</option>"; }).join("") + '</select><select id="sk_nani"></select></div>';
  }
  function watuWa(type) {
    if (type === "ghala") { $("sk_nani").innerHTML = '<option value="' + esc(B.hq) + '">Ghala Kuu (HQ)</option>'; return; }
    $("sk_nani").innerHTML = '<option value="">Chagua jina</option>' + list(B.state()[WENYE[type][1]]).filter(function (e) { return e.id !== B.hq && !e.is_hq; }).map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name) + "</option>"; }).join("");
  }
  function hatiRahisi(title, ndani, rudi) {
    dirisha(title, '<div id="sk_doc"><h3>TON PHONE ACCESSORIES</h3>' + ndani + '</div><div class="r"><button type="button" id="sk_print">🖨️ Chapisha</button><button type="button" id="sk_rudi">⬅ Historia</button></div>');
    $("sk_print").onclick = function () { window.print(); };
    $("sk_rudi").onclick = rudi;
  }
  function historiaSeva(title, rpc, args, chuja, mstari, fungua) {
    dirisha(title, '<div id="sk_h"><div class="it">Inafungua...</div></div>');
    B.rpc(rpc, args).then(function (r) {
      if (!$("sk_h")) return;
      var all = list(r.data).filter(chuja);
      $("sk_h").innerHTML = r.error ? '<div class="it">Imeshindikana kufungua. Angalia mtandao.</div>' : all.map(function (m, i) { return '<div class="it" data-g="' + i + '">' + mstari(m) + "</div>"; }).join("") || '<div class="it">Bado hakuna.</div>';
      $("sk_h").onclick = function (e) { var t = e.target.closest("[data-g]"); if (t) fungua(all[t.dataset.g]); };
    });
  }
  function hatiRejesho(m, k) {
    hatiRahisi("🧾 Hati ya Marejesho", "<div><b>" + esc(m.no) + "</b> · " + esc(lini(m.created_at)) + "</div><div>Kutoka: <b>" + esc(m.from_name) + "</b></div><div>Kwenda: <b>Ghala Kuu (HQ)</b></div><div>Sababu: <b>" + esc(m.sababu) + "</b></div><hr>" + mistari(m) + "<hr><div>Jumla: <b>" + m.total_qty + " pc</b></div><p>Saini ya aliyerudisha: ______________</p><p>Saini ya aliyepokea: ______________</p>", function () { marejesho(k); });
  }
  function marejesho(k) {
    historiaSeva("↩️ Marejesho" + jinaAina(k), "owner_marejesho", {}, function (m) { return list(m.items).some(function (i) { return !!i.phone === k; }); },
      function (m) { return "<b>" + esc(m.no) + "</b> · " + m.total_qty + " pc<br><small>" + esc(m.from_name) + " · " + esc(m.sababu) + "<br>" + esc(lini(m.created_at)) + "</small>"; }, function (m) { hatiRejesho(m, k); });
  }
  /* chagua bidhaa za mhusika kwa kuskani au kuandika idadi */
  function rudisha(k, aina0, nani0, mbovu0) {
    var mbovu = !!mbovu0, aina = aina0 || "duka", nani = nani0 || "", chag = {}, armed = 0;
    skrini((mbovu ? "🛠️ Tenga Mbovu" : "↩️ Rudisha Ghalani") + jinaAina(k), chaguaMtu(true) + '<select id="sk_hali"><option value="">✅ Nzima: inarudi Ghala Kuu</option><option value="1">🛠️ Mbovu: inatengwa, haikabidhiwi</option></select><input id="sk_sababu" placeholder="Sababu / tatizo"><button type="button" class="b-light" id="sk_hist">📋 Marejesho yaliyofanyika</button>', soma, k);
    function zake() { return nani ? list(B.state().prods).filter(function (p) { return yake(p, aina, nani) && B.isPhone(p) === k && Number(p.stock_qty) > 0; }) : []; }
    function chukua(p) { return chag[p.id] || (chag[p.id] = { imeis: [], qty: 0 }); }
    function idadi(p) { var c = chag[p.id]; return c ? c.imeis.length + (Number(c.qty) || 0) : 0; }
    function soma(code) {
      if (!nani) { lia(false); ujumbe("Chagua jina kwanza.", false); return; }
      if (k) {
        var p = zake().filter(function (p) { return zilizopo(p).some(function (e) { return sehemu(e).indexOf(code) !== -1; }); })[0];
        if (!p) { lia(false); ujumbe("Haipo kwake (au imeshauzwa): " + code, false); return; }
        var c = chukua(p), full = zilizopo(p).filter(function (e) { return sehemu(e).indexOf(code) !== -1; })[0];
        if (c.imeis.some(function (x) { return sehemu(full).indexOf(x) !== -1; })) { lia(false); ujumbe("Tayari umeiweka.", false); return; }
        c.imeis.push(code);
      } else {
        var a = bidhaaKwaCode(code, zake());
        if (!a) { lia(false); ujumbe("Haipo kwake: " + code, false); return; }
        if (chukua(a).qty >= Number(a.stock_qty)) { lia(false); ujumbe("Hana zaidi ya hizo.", false); return; }
        chag[a.id].qty++;
      }
      lia(true); ujumbe("✅ Imeongezwa", true); chora();
    }
    function chora() {
      var rows = zake(), jumla = rows.reduce(function (t, p) { return t + idadi(p); }, 0);
      $("sk_list").innerHTML = !nani ? '<div class="it">Chagua anayerudisha.</div>' : !rows.length ? '<div class="it">Hana stoku ya aina hii.</div>' : rows.map(function (p) {
        var c = chag[p.id];
        return '<div class="it"><div class="top"><span><b>' + esc(p.name) + "</b></span><span>anayo " + p.stock_qty + "</span></div>" +
          (k && list(p.scanned_imeis).length ? "<small>" + (c && c.imeis.length ? c.imeis.map(esc).join("<br>") : "Skani IMEI zinazorudi") + "</small><div><b>" + idadi(p) + " pc</b></div>"
            : '<input type="number" inputmode="numeric" min="0" data-p="' + esc(p.id) + '" placeholder="Idadi inayorudi" value="' + (c && c.qty || "") + '">') +
          (idadi(p) ? '<div class="r"><button type="button" data-x="' + esc(p.id) + '">🗑 Ondoa</button></div>' : "") + "</div>";
      }).join("") + '<button type="button" class="big" id="sk_save">↩️ Rudisha (' + jumla + " pc)</button>";
      var b = $("sk_save"); if (b) b.onclick = tuma;
    }
    function tuma() {
      var btn = this, sababu = $("sk_sababu").value.trim();
      var items = zake().filter(idadi).map(function (p) { var c = chag[p.id]; return c.imeis.length ? { prod_id: p.id, imeis: c.imeis } : { prod_id: p.id, qty: Number(c.qty) }; });
      if (!items.length) { ujumbe("Hujachagua mzigo.", false); return; }
      if (sababu.length < 3) { ujumbe("Andika sababu.", false); $("sk_sababu").focus(); return; }
      if (!mbovu && aina === "ghala") { ujumbe("Mzigo huu tayari uko Ghala Kuu. Chagua “Mbovu” au mtu mwingine.", false); return; }
      if (Date.now() - armed > 5000) { armed = Date.now(); btn.textContent = mbovu ? "Gusa tena kutenga kama mbovu" : "Gusa tena kurudisha ghalani"; return; }
      btn.disabled = true; btn.textContent = "Inarudisha...";
      B.rpc(mbovu ? "owner_mbovu_tenga" : "owner_rudisha", { p_type: aina, p_from: nani, p_items: items, p_sababu: sababu }).then(function (r) {
        if (r.error || !r.data) { btn.disabled = false; btn.textContent = "Jaribu tena"; armed = 0; ujumbe((r.error && r.error.message) || "Imeshindikana.", false); return; }
        B.save(); if (mbovu) mbovuOrodha(k); else hatiRejesho(r.data, k); setTimeout(B.refresh, 2500);
      }, function () { btn.disabled = false; btn.textContent = "Jaribu tena"; ujumbe("Hakuna mtandao. Angalia Marejesho kabla ya kurudia.", false); });
    }
    $("sk_hist").onclick = function () { marejesho(k); };
    if (aina === "ghala") nani = B.hq;
    $("sk_aina").value = aina; watuWa(aina); $("sk_nani").value = nani; $("sk_hali").value = mbovu ? "1" : "";
    $("sk_hali").onchange = function () { mbovu = !!this.value; armed = 0; chora(); };
    $("sk_aina").onchange = function () { aina = this.value; chag = {}; watuWa(aina); nani = $("sk_nani").value; chora(); };
    $("sk_nani").onchange = function () { nani = this.value; chag = {}; chora(); };
    $("sk_list").onchange = function (e) { var t = e.target; if (!t.dataset.p) return; var p = zake().filter(function (p) { return p.id === t.dataset.p; })[0]; chukua(p).qty = Math.max(0, Math.min(Math.floor(Number(t.value) || 0), Number(p.stock_qty))); chora(); };
    $("sk_list").onclick = function (e) { var t = e.target; if (t.dataset && t.dataset.x) { delete chag[t.dataset.x]; chora(); } };
    chora();
  }
  var MBOVU = { mbovu: "🛠️ Mbovu", imetengenezwa: "✅ Imetengenezwa, iko ghalani", kwa_supplier: "📮 Imerudishwa kwa supplier", amebadilisha: "✅ Supplier amebadilisha", haitengenezeki: "❌ Haitengenezeki" };
  var mbovuImei = {};   /* IMEI zilizotengwa: zisipokelewe tena kama mpya */
  function pakiaMbovu(done) {
    return B.rpc("owner_mbovu", {}).then(function (r) {
      if (!r || r.error) { if (done) done(null); return; }
      mbovuImei = {};
      list(r.data).forEach(function (m) { if (m.imei && m.status !== "imetengenezwa") sehemu(m.imei).forEach(function (c) { mbovuImei[c] = 1; }); });
      if (done) done(list(r.data));
    }, function () { if (done) done(null); });
  }
  function mbovuOrodha(k) {
    dirisha("🛠️ Mbovu" + jinaAina(k), '<button type="button" class="big" id="mb_mpya">➕ Tenga mbovu</button><div id="sk_h"><div class="it">Inafungua...</div></div>');
    $("mb_mpya").onclick = function () { rudisha(k, "ghala", B.hq, true); };
    pakiaMbovu(function (all) {
      if (!$("sk_h")) return;
      if (!all) { $("sk_h").innerHTML = '<div class="it">Imeshindikana kufungua. Angalia mtandao.</div>'; return; }
      var rows = all.filter(function (m) { return m.phone === k; });
      $("sk_h").innerHTML = rows.map(function (m, i) { return '<div class="it" data-g="' + i + '"><b>' + esc(m.name) + "</b> × " + m.qty + (m.imei ? "<br><small>" + esc(m.imei) + "</small>" : "") + "<br><small>" + esc(m.no) + " · kutoka " + esc(m.from_name) + "<br>" + esc(m.sababu) + "</small><br>" + MBOVU[m.status] + "</div>"; }).join("") || '<div class="it">Hakuna mbovu.</div>';
      $("sk_h").onclick = function (e) { var t = e.target.closest("[data-g]"); if (t) mbovuMoja(rows[t.dataset.g], k); };
    });
  }
  function mbovuMoja(m, k) {
    var wazi = m.status === "mbovu" || m.status === "kwa_supplier";
    dirisha("🛠️ " + m.no, '<div class="it"><b>' + esc(m.name) + "</b> × " + m.qty + (m.imei ? "<br><small>" + esc(m.imei) + "</small>" : "") + "<br><small>Kutoka " + esc(m.from_name) + " · " + esc(lini(m.created_at)) + "<br>Tatizo: " + esc(m.sababu) + "</small><br>" + MBOVU[m.status] +
      list(m.historia).map(function (h) { return "<br><small>" + esc(lini(h.wakati)) + " · " + MBOVU[h.status] + " · " + esc(h.maelezo) + "</small>"; }).join("") + "</div>" +
      (wazi ? '<div class="it"><select id="mb_st">' + ["imetengenezwa", "kwa_supplier", "amebadilisha", "haitengenezeki"].filter(function (x) { return x !== m.status; }).map(function (x) { return '<option value="' + x + '">' + MBOVU[x] + "</option>"; }).join("") + '</select><input id="mb_m" placeholder="Maelezo"><button type="button" class="big" id="mb_ok">Hifadhi</button></div>' : "") +
      '<div id="sk_msg"></div><button type="button" class="b-light" id="mb_dai">📮 Fungua dai kwa supplier</button><div class="r"><button type="button" id="mb_back">⬅ Mbovu</button></div>');
    $("mb_back").onclick = function () { mbovuOrodha(k); };
    $("mb_dai").onclick = function () { daiJipya({ jina: m.name, idadi: m.qty }); $("dai_aina").value = "mbovu"; $("dai_maelezo").value = (m.imei ? m.imei + " · " : "") + m.sababu; };
    var armed = 0;
    if ($("mb_ok")) $("mb_ok").onclick = function () {
      var btn = this;
      if (Date.now() - armed > 5000) { armed = Date.now(); btn.textContent = "Gusa tena kuthibitisha"; return; }
      B.rpc("owner_mbovu_tatua", { p_id: m.id, p_status: $("mb_st").value, p_maelezo: $("mb_m").value.trim() }).then(function (r) {
        if (r.error) { armed = 0; btn.textContent = "Hifadhi"; ujumbe(r.error.message, false); return; }
        B.save(); mbovuOrodha(k); setTimeout(B.refresh, 2500);
      }, function () { ujumbe("Hakuna mtandao.", false); });
    };
  }
  function hatiHesabu(h, k) {
    var m = h.matokeo;
    hatiRahisi("🧾 Matokeo ya Hesabu", "<div><b>" + esc(h.no) + "</b> · " + esc(lini(h.created_at)) + "</div><div>Mhusika: <b>" + esc(h.holder_name) + "</b></div><div>Zinazokosekana: <b>" + h.pungufu + "</b></div><div>Zilizozidi: <b>" + h.ziada + "</b></div><hr>" +
      list(m.bidhaa).map(function (i) { var t = i.imepatikana - i.inatakiwa; return '<div class="ln"><b>' + esc(i.name) + "</b><br>Mfumo " + i.inatakiwa + " · zilizopo " + i.imepatikana + (t < 0 ? " · <b>pungufu " + (-t) + "</b>" : t > 0 ? " · ziada " + t : " ✅") + (list(i.zinazokosekana).length ? "<br><small>" + i.zinazokosekana.map(esc).join("<br>") + "</small>" : "") + "</div>"; }).join("") +
      (list(m.ziada_imei).length ? "<p>IMEI zisizo kwake kwenye mfumo:<br><small>" + m.ziada_imei.map(esc).join("<br>") + "</small></p>" : "") + "<p>Saini ya aliyehesabu: ______________</p><p>Saini ya mhusika: ______________</p>", function () { hesabuHistoria(k); });
  }
  function hesabuHistoria(k) {
    historiaSeva("🔢 Hesabu zilizopita" + jinaAina(k), "owner_hesabu_orodha", { p_aina: k ? "simu" : "acc" }, function () { return true; },
      function (h) { return "<b>" + esc(h.holder_name) + "</b><br><small>" + esc(h.no) + " · " + esc(lini(h.created_at)) + "</small><br>" + (h.pungufu || h.ziada ? "⚠️ pungufu " + h.pungufu + " · ziada " + h.ziada : "✅ Iko sawa"); }, function (h) { hatiHesabu(h, k); });
  }
  function hesabu(k) {   /* hesabu "bila kuona": haionyeshi mfumo unasema ngapi hadi umalize */
    var aina = "ghala", nani = B.hq, d = { imeis: [], qty: {} }, armed = 0;
    skrini("🔢 Hesabu Stoku" + jinaAina(k), chaguaMtu(true) + '<button type="button" class="b-light" id="sk_hist">📋 Hesabu zilizopita</button>', soma, k);
    function key() { return "ton_hesabu_" + (k ? "s" : "a") + "_" + aina + "_" + nani; }
    function pakia() { d = { imeis: [], qty: {} }; try { d = JSON.parse(localStorage.getItem(key())) || d; } catch (e) {} }
    function hifadhi() { try { localStorage.setItem(key(), JSON.stringify(d)); } catch (e) {} }
    function zake() { return nani ? list(B.state().prods).filter(function (p) { return yake(p, aina, nani) && B.isPhone(p) === k; }) : []; }
    function soma(code) {
      if (!nani) { lia(false); ujumbe("Chagua jina kwanza.", false); return; }
      if (k) {
        if (!imeiSahihi(code)) { lia(false); ujumbe("Si IMEI sahihi: " + code, false); return; }
        var mbili = zake().reduce(function (a, p) { return a || list(p.scanned_imeis).filter(function (e) { return sehemu(e).indexOf(code) !== -1; })[0]; }, null);
        if (d.imeis.some(function (c) { return c === code || (mbili && sehemu(mbili).indexOf(c) !== -1); })) { lia(false); ujumbe("Umeshaihesabu.", false); return; }
        d.imeis.unshift(code);
      } else {
        var a = bidhaaKwaCode(code, zake());
        if (!a) { lia(false); ujumbe("Barcode hii haipo kwake: " + code, false); return; }
        d.qty[a.id] = (Number(d.qty[a.id]) || 0) + 1;
      }
      hifadhi(); lia(true); ujumbe("✅ Imehesabiwa", true); chora();
    }
    function chora() {
      var jumla = k ? d.imeis.length : Object.keys(d.qty).reduce(function (a, i) { return a + (Number(d.qty[i]) || 0); }, 0);
      $("sk_list").innerHTML = !nani ? '<div class="it">Chagua unayemhesabia.</div>' :
        (k ? '<div class="it">Ulizoskani: <b>' + jumla + "</b><br><small>" + d.imeis.slice(0, 5).map(esc).join("<br>") + "</small>" + (jumla ? '<div class="r"><button type="button" data-undo="1">↶ Futa ya mwisho</button></div>' : "") + "</div>"
          : zake().map(function (p) { return '<div class="it"><b>' + esc(p.name) + '</b><input type="number" inputmode="numeric" min="0" data-p="' + esc(p.id) + '" placeholder="Ulizohesabu" value="' + esc(d.qty[p.id] == null ? "" : d.qty[p.id]) + '"></div>'; }).join("") || '<div class="it">Hana accessory kwenye mfumo.</div>') +
        '<button type="button" class="big" id="sk_save">✅ Maliza hesabu</button>';
      var b = $("sk_save"); if (b) b.onclick = tuma;
    }
    function tuma() {
      var btn = this;
      if (Date.now() - armed > 5000) { armed = Date.now(); btn.textContent = "Gusa tena: umemaliza kuhesabu?"; return; }
      btn.disabled = true;
      B.rpc("owner_hesabu", { p_type: aina, p_id: nani, p_aina: k ? "simu" : "acc", p_imeis: d.imeis, p_qty: d.qty }).then(function (r) {
        if (r.error || !r.data) { btn.disabled = false; armed = 0; btn.textContent = "Jaribu tena"; ujumbe((r.error && r.error.message) || "Imeshindikana.", false); return; }
        try { localStorage.removeItem(key()); } catch (e) {}
        hatiHesabu(r.data, k);
      }, function () { btn.disabled = false; ujumbe("Hakuna mtandao. Hesabu yako imebaki kwenye simu.", false); });
    }
    $("sk_hist").onclick = function () { hesabuHistoria(k); };
    watuWa(aina); pakia();
    $("sk_aina").onchange = function () { aina = this.value; watuWa(aina); nani = $("sk_nani").value; pakia(); chora(); };
    $("sk_nani").onchange = function () { nani = this.value; pakia(); chora(); };
    $("sk_list").oninput = function (e) { var t = e.target; if (!t.dataset.p) return; d.qty[t.dataset.p] = Math.max(0, Math.floor(Number(t.value) || 0)); hifadhi(); };
    $("sk_list").onclick = function (e) { if (e.target.dataset && e.target.dataset.undo) { d.imeis.shift(); hifadhi(); chora(); } };
    chora();
  }
  function historiaImei() {
    var no = 0;
    skrini("🔎 Historia ya IMEI", "", function (code) {
      var mimi = ++no;
      $("sk_list").innerHTML = '<div class="it">Inatafuta...</div>';
      B.rpc("owner_imei", { p_imei: code }).then(function (r) {
        if (mimi !== no || !$("sk_list")) return;
        if (r.error) { $("sk_list").innerHTML = ""; ujumbe(r.error.message, false); return; }
        var x = r.data;
        $("sk_list").innerHTML = '<div class="it"><b>' + esc(x.imei) + "</b><br>" + (x.imeuzwa ? "💰 Imeshauzwa" : list(x.ipo).length ? "📍 Ipo: " + x.ipo.map(function (i) { return esc(i.kwa) + " (" + esc(i.name) + ")"; }).join(", ") : "Haipo kwenye mfumo") + "</div>" +
          list(x.matukio).map(function (m) { return '<div class="it"><b>' + esc(m.tukio) + "</b><br><small>" + esc(lini(m.wakati)) + "<br>" + esc(m.maelezo) + "</small></div>"; }).join("");
      }, function () { if ($("sk_list")) $("sk_list").innerHTML = '<div class="it">Hakuna mtandao.</div>'; });
    }, true);
  }
  var DAI = { wazi: "⏳ Wazi", amelipa: "✅ Amelipa", amebadilisha: "✅ Amebadilisha", amekataa: "❌ Amekataa" };
  var TATIZO = { pungufu: "Pungufu", mbovu: "Mbovu", nyingine: "Nyingine" };
  function madai() {
    dirisha("📮 Madai kwa Supplier", '<button type="button" class="big" id="dai_mpya">➕ Dai jipya</button><div id="sk_h"><div class="it">Inafungua...</div></div><div class="r"><button type="button" id="od_back">⬅ Oda zote</button></div>');
    $("dai_mpya").onclick = function () { daiJipya({}); };
    $("od_back").onclick = odaOrodha;
    B.rpc("owner_madai", {}).then(function (r) {
      if (!$("sk_h")) return;
      var all = list(r.data);
      $("sk_h").innerHTML = r.error ? '<div class="it">Imeshindikana kufungua.</div>' : all.map(function (x, i) { var d = x.data; return '<div class="it" data-g="' + i + '"><b>' + esc(d.supplier) + "</b> · " + DAI[x.status] + "<br><small>" + esc(x.no) + " · " + TATIZO[d.aina] + " " + esc(d.idadi) + " × " + esc(d.jina) + (d.oda ? " · " + esc(d.oda) : "") + "<br>" + esc(lini(x.created_at)) + "</small></div>"; }).join("") || '<div class="it">Hakuna madai.</div>';
      $("sk_h").onclick = function (e) { var t = e.target.closest("[data-g]"); if (t) daiMoja(all[t.dataset.g]); };
    });
  }
  function daiJipya(v) {
    dirisha("➕ Dai jipya", '<div class="it"><small>Supplier</small><input id="dai_supplier" value="' + esc(v.supplier || "") + '"><small>Namba ya oda (kama ipo)</small><input id="dai_oda" value="' + esc(v.oda || "") + '"><small>Bidhaa</small><input id="dai_jina" value="' + esc(v.jina || "") + '"><small>Idadi</small><input id="dai_idadi" type="number" inputmode="numeric" value="' + esc(v.idadi || "") + '"><small>Tatizo</small><select id="dai_aina">' + Object.keys(TATIZO).map(function (k) { return '<option value="' + k + '">' + TATIZO[k] + "</option>"; }).join("") + '</select><small>Maelezo / IMEI</small><input id="dai_maelezo"></div><div id="sk_msg"></div><button type="button" class="big" id="dai_save">💾 Fungua dai</button><div class="r"><button type="button" id="od_back">⬅ Madai</button></div>');
    $("od_back").onclick = madai;
    $("dai_save").onclick = function () {
      var btn = this, p = {};
      ["supplier", "oda", "jina", "idadi", "aina", "maelezo"].forEach(function (k) { p[k] = $("dai_" + k).value.trim(); });
      p.idadi = Math.floor(Number(p.idadi)) || 0; btn.disabled = true;
      B.rpc("owner_dai", { p_id: null, p: p }).then(function (r) { if (r.error) { btn.disabled = false; ujumbe(r.error.message, false); return; } madai(); }, function () { btn.disabled = false; ujumbe("Hakuna mtandao.", false); });
    };
  }
  function daiMoja(x) {
    var d = x.data;
    dirisha("📮 " + x.no, '<div class="it"><b>' + esc(d.supplier) + "</b><br>" + TATIZO[d.aina] + " " + esc(d.idadi) + " × " + esc(d.jina) + "<br><small>" + esc(d.maelezo || "") + "</small></div>" +
      '<div class="it">' + list(x.historia).map(function (h) { return "<small>" + esc(lini(h.wakati)) + " · " + DAI[h.status] + (h.maelezo ? " · " + esc(h.maelezo) : "") + "</small><br>"; }).join("") + "</div>" +
      (x.status === "wazi" ? '<div class="it"><select id="dai_st"><option value="amelipa">Amelipa</option><option value="amebadilisha">Amebadilisha bidhaa</option><option value="amekataa">Amekataa</option></select><input id="dai_m" placeholder="Maelezo (mfano: amerudisha USD 16)"><button type="button" class="big" id="dai_funga">Funga dai</button></div>' : "") +
      '<div id="sk_msg"></div><div class="r"><button type="button" id="od_back">⬅ Madai</button></div>');
    $("od_back").onclick = madai;
    if ($("dai_funga")) $("dai_funga").onclick = function () {
      B.rpc("owner_dai", { p_id: x.id, p: { status: $("dai_st").value, maelezo: $("dai_m").value.trim() } }).then(function (r) { if (r.error) { ujumbe(r.error.message, false); return; } madai(); }, function () { ujumbe("Hakuna mtandao.", false); });
    };
  }

  /* =================== ODA ZA CHINA: oda -> njiani -> imefika -> ghala kuu -> kugawa =================== */
  var HATUA = [["imeagizwa", "📝 Imeagizwa"], ["ghala_china", "🏭 Ghala China"], ["njiani", "🚢 Njiani"], ["forodha", "🛃 Forodha"], ["imefika", "📍 Imefika"], ["imepokelewa", "✅ Imepokelewa"]];
  function halioda(o) { var h = HATUA.filter(function (x) { return x[0] === o.status; })[0]; return h ? h[1] : "⛔ Imesitishwa"; }
  function thamani(d) { return list(d.items).reduce(function (a, i) { return a + Number(i.idadi) * Number(i.bei); }, 0) * Number(d.kiwango); }
  function ziada(d) { return Number(d.usafiri || 0) + Number(d.ushuru || 0) + Number(d.mengine || 0); }
  function gharama(d, i) {   /* gharama kamili ya pc moja: bei + sehemu yake ya usafiri na ushuru, kwa zilizofika */
    var v = list(d.items).reduce(function (a, x) { return a + Number(x.zimefika == null ? x.idadi : x.zimefika) * Number(x.bei); }, 0) * Number(d.kiwango);
    return v ? Math.round(Number(i.bei) * Number(d.kiwango) * (1 + ziada(d) / v)) : 0;
  }
  var NYARAKA = [["ankara", "Commercial invoice"], ["packing", "Packing list"], ["malipo", "Uthibitisho wa malipo"], ["imei", "Orodha ya IMEI"], ["bl", "Bill of Lading / Air Waybill"], ["ubora", "Cheti cha ubora (uliza wakala wa forodha)"], ["ushuru", "Risiti ya ushuru"]];
  function imechelewa(o) { return o.status !== "imepokelewa" && o.status !== "imesitishwa" && o.status !== "imefika" && /^\d{4}-\d\d-\d\d$/.test(o.data.tarehe || "") && o.data.tarehe < new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); }
  function hatiPO(o) {   /* hati ya oda ya kumtumia supplier (Kiingereza) */
    var d = o.data, jumla = list(d.items).reduce(function (a, i) { return a + i.idadi * i.bei; }, 0);
    dirisha("🖨️ Purchase Order", '<div id="sk_doc"><h3>TON PHONE ACCESSORIES</h3><div style="text-align:center">Moshi, Tanzania · tonphoneaccessories@gmail.com</div><h3>PURCHASE ORDER</h3><div>No: <b>' + esc(o.no) + "</b></div><div>Date: " + esc(new Date(o.created_at).toLocaleDateString("en-GB", { timeZone: "Africa/Dar_es_Salaam" })) + "</div><div>Supplier: <b>" + esc(d.supplier) + "</b></div><div>Invoice ref: " + esc(d.ankara) + "</div>" + (d.njia ? "<div>Shipping: " + (d.njia === "anga" ? "Air" : "Sea") + " (via freight forwarder)</div>" : "") + "<hr>" +
      list(d.items).map(function (i) { return '<div class="ln"><b>' + esc(i.jina) + "</b><br>Qty " + i.idadi + " × " + esc(d.sarafu) + " " + i.bei + " = <b>" + esc(d.sarafu) + " " + (i.idadi * i.bei).toLocaleString("en-US") + "</b></div>"; }).join("") +
      "<hr><div>Total: <b>" + esc(d.sarafu) + " " + jumla.toLocaleString("en-US") + "</b></div><p>Please send packing list, photos before shipping and IMEI list for all phones.</p><p>Authorised signature: ______________</p></div>" +
      '<div class="r"><button type="button" id="sk_print">🖨️ Chapisha / PDF</button><button type="button" id="od_back">⬅ Rudi</button></div>');
    $("sk_print").onclick = function () { window.print(); };
    $("od_back").onclick = function () { odaMoja(o); };
  }
  function ripoti(all) {
    var S = {};
    all.filter(function (o) { return !o.jaribio && o.status !== "imesitishwa"; }).forEach(function (o) {
      var k = o.data.supplier, x = S[k] || (S[k] = { oda: 0, pesa: 0, agiza: 0, fika: 0, punguf: 0, siku: [], deni: 0 });
      x.oda++; x.pesa += thamani(o.data); x.deni += Math.max(0, thamani(o.data) - list(o.data.malipo).reduce(function (a, m) { return a + Number(m.kiasi); }, 0));
      if (o.status === "imepokelewa") { list(o.data.items).forEach(function (i) { x.agiza += Number(i.idadi); x.fika += Number(i.zimefika); x.punguf += Math.max(0, i.idadi - i.zimefika); }); x.siku.push((new Date(o.data.ilipokelewa) - new Date(o.created_at)) / 864e5); }
    });
    dirisha("📊 Ripoti ya Suppliers", (Object.keys(S).map(function (k) { var x = S[k]; return '<div class="it"><b>' + esc(k) + "</b><br><small>Oda " + x.oda + " · thamani " + tzs(Math.round(x.pesa)) + "<br>Unadaiwa: " + tzs(Math.round(x.deni)) + (x.agiza ? "<br>Zilizopungua: " + x.punguf + " kati ya " + x.agiza + "<br>Wastani wa siku kufika: " + Math.round(x.siku.reduce(function (a, b) { return a + b; }, 0) / x.siku.length) : "<br>Bado hakuna mzigo uliopokelewa") + "</small></div>"; }).join("") || '<div class="it">Bado hakuna data (oda za jaribio hazihesabiwi).</div>') + '<div class="r"><button type="button" id="od_back">⬅ Oda zote</button></div>');
    $("od_back").onclick = odaOrodha;
  }
  function tenda(id, tendo, p, sawa) {
    B.rpc("owner_oda_tenda", { p_id: id, p_tendo: tendo, p: p }).then(function (r) {
      if (r.error) { ujumbe(r.error.message || "Imeshindikana", false); return; }
      sawa(r.data);
    }, function () { ujumbe("Hakuna mtandao. Fungua orodha uone kama imehifadhiwa kabla ya kurudia.", false); });
  }
  function odaOrodha() {
    dirisha("🚢 Oda za China", '<label class="big" style="display:block;background:#1d4ed8;color:#fff;border-radius:16px;padding:18px 10px;text-align:center;font-weight:900;font-size:16px;margin-bottom:8px">📎 Chagua invoice ya China<input id="od_faili" type="file" accept=".xlsx,.csv,.txt,image/*,application/pdf" style="display:none"></label><button type="button" class="big" id="od_mpya">➕ Oda mpya (andika mwenyewe)</button><div class="r"><button type="button" id="od_rip">📊 Ripoti ya suppliers</button><button type="button" id="od_madai">📮 Madai</button></div><input id="od_tafuta" placeholder="🔎 Tafuta supplier, ankara, bidhaa"><div id="sk_msg"></div><div id="od_l"><div class="it">Inafungua...</div></div>');
    $("od_mpya").onclick = function () { odaFomu(null); };
    $("od_faili").onchange = function () { if (this.files[0]) odaFomu(null, this.files[0]); };
    B.rpc("owner_oda_orodha", {}).then(function (r) {
      if (!$("od_l")) return;
      if (r.error) { $("od_l").innerHTML = '<div class="it">Imeshindikana kufungua. Angalia mtandao.</div>'; return; }
      var all = list(r.data);
      var njiani = all.filter(function (o) { return !o.jaribio && o.status !== "imepokelewa" && o.status !== "imesitishwa"; });
      $("od_l").innerHTML = '<div class="it"><small>Oda ambazo hazijapokelewa</small><br><b>' + njiani.length + " · " + tzs(Math.round(njiani.reduce(function (a, o) { return a + thamani(o.data); }, 0))) + "</b>" + (all.filter(imechelewa).length ? "<br>⚠️ Zilizochelewa: " + all.filter(imechelewa).length : "") + "</div>" +
        (all.map(function (o, i) { return '<div class="it" data-o="' + i + '"><b>' + esc(o.no) + "</b>" + (o.jaribio ? " 🧪 JARIBIO" : "") + "<br><small>" + esc(o.data.supplier) + " · ankara " + esc(o.data.ankara) + " · " + list(o.data.items).reduce(function (a, x) { return a + Number(x.idadi); }, 0) + " pc</small><br>" + halioda(o) + (imechelewa(o) ? " · ⚠️ IMECHELEWA" : "") + "</div>"; }).join("") || '<div class="it">Bado hakuna oda. Gusa “Oda mpya”.</div>');
      $("od_l").onclick = function (e) { var t = e.target.closest("[data-o]"); if (t) odaMoja(all[t.dataset.o]); };
      $("od_rip").onclick = function () { ripoti(all); };
      $("od_madai").onclick = madai;
      $("od_tafuta").oninput = function () { var q = low(this.value); [].forEach.call(document.querySelectorAll("#od_l [data-o]"), function (el) { var o = all[el.dataset.o]; el.style.display = low(JSON.stringify([o.no, o.data.supplier, o.data.ankara, o.data.mzigo, o.data.items])).indexOf(q) !== -1 ? "" : "none"; }); };
    });
  }
  /* kusoma invoice ndani ya simu: hakuna kinachotumwa popote */
  function fungaZip(buf) {
    var b = new DataView(buf), u = new Uint8Array(buf), e = u.length - 22;
    while (e >= 0 && b.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("zip");
    var n = b.getUint16(e + 10, true), p = b.getUint32(e + 16, true), out = {};
    for (var i = 0; i < n; i++) {
      var nl = b.getUint16(p + 28, true), lo = b.getUint32(p + 42, true), at = lo + 30 + b.getUint16(lo + 26, true) + b.getUint16(lo + 28, true);
      out[new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl))] = { njia: b.getUint16(p + 10, true), data: u.subarray(at, at + b.getUint32(p + 20, true)) };
      p += 46 + nl + b.getUint16(p + 30, true) + b.getUint16(p + 32, true);
    }
    return out;
  }
  function andiko(f) {
    if (!f) return Promise.resolve("");
    if (f.njia === 0) return Promise.resolve(new TextDecoder().decode(f.data));
    return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  }
  function somaExcel(buf) {
    var z = fungaZip(buf), xml = function (t) { return new DOMParser().parseFromString(t || "<x/>", "application/xml"); };
    var karatasi = Object.keys(z).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort()[0];
    return Promise.all([andiko(z["xl/sharedStrings.xml"]), andiko(z[karatasi])]).then(function (r) {
      var maneno = [].map.call(xml(r[0]).getElementsByTagName("si"), function (si) { return [].map.call(si.getElementsByTagName("t"), function (t) { return t.textContent; }).join(""); });
      return [].map.call(xml(r[1]).getElementsByTagName("row"), function (row) {
        var cells = [];
        [].forEach.call(row.getElementsByTagName("c"), function (c) {
          var col = (c.getAttribute("r") || "A").replace(/\d+/g, "").split("").reduce(function (a, x) { return a * 26 + x.charCodeAt(0) - 64; }, 0) - 1;
          var v = c.getElementsByTagName("v")[0], t = c.getAttribute("t");
          cells[col] = t === "s" ? maneno[+(v && v.textContent)] : t === "inlineStr" ? c.textContent : v ? v.textContent : "";
        });
        return Array.from(cells, function (x) { return String(x == null ? "" : x).trim(); });
      });
    });
  }
  function namba(x) { var n = Number(String(x == null ? "" : x).replace(/[¥￥$,\s]|RMB|CNY|USD|元|pcs|个|台|部/gi, "")); return isFinite(n) ? n : 0; }
  function bidhaaZaInvoice(rows) {
    var J = /品名|产品|名称|型号|货物|description|item|product|model|goods|bidhaa|jina/i, I = /数量|qty|quantity|pcs|idadi/i, BEI = /单价|unit\s*price|u\/?price|price|bei/i, JML = /合计|总计|总额|total|jumla/i;
    var c = null, out = [];
    rows.forEach(function (r) {
      if (!c) {
        var j = -1, i = -1, b = -1;
        r.forEach(function (x, n) { if (I.test(x) && i < 0) i = n; else if (BEI.test(x) && !JML.test(x) && b < 0) b = n; else if (J.test(x) && j < 0) j = n; });
        if (j >= 0 && i >= 0 && b >= 0) c = { j: j, i: i, b: b };
        return;
      }
      var jina = String(r[c.j] || "").trim(), idadi = Math.round(namba(r[c.i])), bei = namba(r[c.b]);
      if (jina && idadi > 0 && bei > 0 && !JML.test(jina)) out.push({ jina: jina.slice(0, 80), idadi: idadi, bei: bei });
    });
    if (!c) rows.forEach(function (r) {   /* bila vichwa: jina | idadi | bei */
      var a = r.filter(function (x) { return x !== ""; });
      if (a.length < 3) return;
      var jina = a[0], idadi = Math.round(namba(a[1])), bei = namba(a[2]);
      if (idadi > 0 && bei > 0 && !JML.test(jina)) out.push({ jina: jina.slice(0, 80), idadi: idadi, bei: bei });
    });
    out.forEach(function (x) { x.aina = /charger|cable|case|cover|earphone|headset|power\s*bank|speaker|battery|充电|数据线|耳机|壳|膜|音箱|电池/i.test(x.jina) ? "acc" : "simu"; });
    return out.slice(0, 100);
  }
  function mistariYaMaandishi(t) { return String(t).split(/\r?\n/).map(function (l) { return l.split(/\t|\||;|，/).map(function (x) { return x.trim(); }); }); }
  function leteRate(c) {   /* rate ya soko, husasishwa mara moja kwa siku; tunatuma jina la sarafu tu */
    var K = "ton_rate_" + c, z = null;
    try { z = JSON.parse(localStorage.getItem(K)); } catch (e) {}
    if (z && Date.now() - z.t < 6 * 36e5) return Promise.resolve(z);
    return fetch("https://open.er-api.com/v6/latest/" + c, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var v = j && j.result === "success" && j.rates && Number(j.rates.TZS);
      if (!(v > 0)) throw new Error("rate");
      var n = { v: Math.round(v * 100) / 100, t: Date.now(), siku: j.time_last_update_unix * 1000 };
      try { localStorage.setItem(K, JSON.stringify(n)); } catch (e) {}
      return n;
    }).catch(function () { if (z) return z; throw new Error("rate"); });
  }
  function vichwaVyaInvoice(rows) {   /* supplier, namba ya ankara, tarehe na simu kutoka Excel */
    var juu = rows.slice(0, 15).map(function (r) { return r.filter(Boolean).join(" "); }).filter(Boolean), yote = juu.join("\n");
    var jina = juu.filter(function (l) { return /公司|有限|co\.|ltd|limited|trading|technology|electronics|factory/i.test(l); })[0] || "";
    var no = yote.match(/(?:invoice\s*(?:no\.?|number|#)|发票号码?|订单号|单号|P\.?I\.?\s*no\.?)\s*[:：#]?\s*([A-Z0-9][A-Z0-9\/_-]{2,})/i);
    var tel = yote.match(/(?:tel|phone|whatsapp|wechat|电话|微信)\s*[:：]?\s*(\+?[\d\s-]{7,20}\d)/i);
    var t = yote.match(/(20\d\d)\s*[-\/.年]\s*(\d{1,2})\s*[-\/.月]\s*(\d{1,2})/);
    return { tarehe_invoice: t ? t[1] + "-" + ("0" + t[2]).slice(-2) + "-" + ("0" + t[3]).slice(-2) : "", supplier: (jina.split(/\s{3,}/).filter(function (p) { return /公司|有限|co\.|ltd|limited|trading|technology|electronics|factory/i.test(p); })[0] || jina).replace(/\s*(形式发票|商业发票|发票|proforma invoice|commercial invoice|invoice)\s*/ig, " ").trim().slice(0, 100), ankara: no ? no[1] : "", mawasiliano: tel ? tel[1].trim() : "" };
  }
  /* ---- usomaji wa invoice ndani ya simu (hakuna AI ya nje; invoice haiondoki kwenye simu) ---- */
  var TESS = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/legacy/build/";
  var msomaji = null, maendeleo = function () {};
  function pakiaScript(u) {
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("pakua")); }; document.head.appendChild(s); });
  }
  function fanyaMsomaji() {
    if (msomaji) return msomaji;
    msomaji = (window.Tesseract ? Promise.resolve() : pakiaScript(TESS)).then(function () {
      return window.Tesseract.createWorker(["eng", "chi_sim"], 1, { logger: function (m) { maendeleo(m); } });
    }).then(function (w) { return Promise.resolve(w.setParameters({ preserve_interword_spaces: "1" })).then(function () { return w; }); });
    msomaji.catch(function () { msomaji = null; });
    return msomaji;
  }
  function somaPicha(url) { return fanyaMsomaji().then(function (w) { return w.recognize(url); }).then(function (r) { return r.data.text; }); }
  function somaPdf(buf) {
    return import(PDFJS + "pdf.min.mjs").then(function (lib) {
      lib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs";
      return lib.getDocument({ data: new Uint8Array(buf), cMapUrl: PDFJS + "../../cmaps/", cMapPacked: true, standardFontDataUrl: PDFJS + "../../standard_fonts/" }).promise;
    }).then(function (doc) {
      var kurasa = [], n = Math.min(doc.numPages, 5);
      function ukurasa(i) {
        if (i > n) return Promise.resolve(kurasa.join("\n"));
        return doc.getPage(i).then(function (pg) {
          return pg.getTextContent().then(function (tc) {
            var mistari = [];
            tc.items.forEach(function (it) {
              if (!String(it.str).trim()) return;
              var y = it.transform[5], m = mistari.filter(function (x) { return Math.abs(x.y - y) < 4; })[0];
              if (!m) mistari.push(m = { y: y, v: [] });
              m.v.push({ x: it.transform[4], t: it.str });
            });
            if (mistari.length) return mistari.sort(function (a, b) { return b.y - a.y; }).map(function (m) { return m.v.sort(function (a, b) { return a.x - b.x; }).map(function (v) { return v.t; }).join("  "); }).join("\n");
            /* PDF ya picha (scan): chora ukurasa kisha usome kama picha */
            var vp = pg.getViewport({ scale: 2.2 }), c = document.createElement("canvas");
            c.width = vp.width; c.height = vp.height;
            return pg.render({ canvasContext: c.getContext("2d"), viewport: vp, canvas: c }).promise.then(function () { return somaPicha(c.toDataURL("image/png")); });
          });
        }).then(function (t) { kurasa.push(t); return ukurasa(i + 1); });
      }
      return ukurasa(1);
    });
  }
  /* mistari ya jedwali inamchanganya msomaji: kuza picha, futa mistari mirefu iliyolala na iliyosimama */
  function bilaMistari(url) {
    return new Promise(function (ok, no) {
      var img = new Image();
      img.onload = function () {
        var k = Math.min(3, Math.max(1, 2560 / img.width)), c = document.createElement("canvas"), W = c.width = Math.round(img.width * k), H = c.height = Math.round(img.height * k), g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
        var im = g.getImageData(0, 0, W, H), p = im.data, n = W * H, a = new Uint8Array(n), toa = new Uint8Array(n), L = Math.round(W * 0.04), i, x, y, s;
        for (i = 0; i < n; i++) a[i] = (p[4 * i] * 299 + p[4 * i + 1] * 587 + p[4 * i + 2] * 114) / 1000;
        for (y = 0; y < H; y++) for (x = 0, s = 0; x <= W; x++) if (x === W || a[y * W + x] >= 170) { if (x - s >= L) for (i = s; i < x; i++) toa[y * W + i] = 1; s = x + 1; }
        for (x = 0; x < W; x++) for (y = 0, s = 0; y <= H; y++) if (y === H || a[y * W + x] >= 170) { if (y - s >= L) for (i = s; i < y; i++) toa[i * W + x] = 1; s = y + 1; }
        for (i = 0; i < n; i++) p[4 * i] = p[4 * i + 1] = p[4 * i + 2] = toa[i] ? 255 : a[i];
        g.putImageData(im, 0, 0); ok(c.toDataURL("image/png"));
      };
      img.onerror = function () { no(new Error("picha")); };
      img.src = url;
    });
  }
  function changanuaMaandishi(maandishi) {
    var mistari = String(maandishi).split(/\r?\n/).map(function (l) {
      return l.replace(/(\d)\s?\.\s(?=\d)/g, "$1.").replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, "$1").replace(/[|¦\[\]{}_]/g, "  ").trim();
    }).filter(Boolean);
    var RUKA = /total|合计|总计|总额|subtotal|freight|运费|deposit|定金|balance|bank|account|swift|tel\b|phone\s*[:：]|whatsapp|wechat|电话|微信|invoice|date|日期|address|地址|carton|weight|cbm|payment|付款|shipping|shipping mark|唛头|运单|\bETA\b|complaint|manager|deliver/i;
    var items = [], hakiki = 0, jumla = 0, nauli = 0;
    function n(t) { return Number(t.replace(/[^\d.]/g, "")); }
    mistari.forEach(function (l) {
      var re = /(?:^|\s)((?:[¥￥$]|RMB|CNY|USD)?\s?\d{1,3}(?:,\d{3})+(?:\.\d+)?|(?:[¥￥$]|RMB|CNY|USD)?\s?\d+(?:\.\d+)?)(?=\s*(?:pcs|pc|units?|个|台|部|只|套|元|RMB|CNY|USD)?(?:\s|$))/gi, m, nums = [];
      while ((m = re.exec(l))) nums.push({ v: n(m[1]), at: m.index });
      if (nums.length && /total|合计|总计|总额/i.test(l)) { jumla = nums[nums.length - 1].v; return; }
      if (nums.length && /freight|shipping cost|运费/i.test(l)) { nauli = nums[nums.length - 1].v; return; }
      if (nums.length < 2) return;
      var chagua = null, sahihi = false;
      for (var k = nums.length - 1; k >= 2 && !chagua; k--)   /* idadi x bei = jumla ya mstari */
        for (var j = k - 1; j >= 1 && !chagua; j--)
          for (var i = j - 1; i >= 0 && !chagua; i--)
            if (nums[k].v > 0 && nums[i].v > 0 && nums[j].v > 0 && Math.abs(nums[i].v * nums[j].v - nums[k].v) <= Math.max(0.05, nums[k].v * 0.005)) { chagua = [nums[i], nums[j]]; sahihi = true; }
      if (!sahihi && RUKA.test(l)) return;   /* mstari uliothibitishwa kwa hesabu hauachwi */
      if (!chagua) chagua = [nums[nums.length - 2], nums[nums.length - 1]];
      var q = chagua[0].v, bei = chagua[1].v;
      if (q !== Math.round(q) && bei === Math.round(bei)) { var t = q; q = bei; bei = t; }
      if (!(q > 0 && q === Math.round(q) && q <= 100000 && bei > 0)) return;
      var jina = l.slice(0, chagua[0].at).replace(/^\s*\d{1,3}\s*[.)、]?\s+/, "").replace(/^[a-z]\s+/, "").replace(/\s{2,}/g, " ").replace(/[\s:：\-–,.]+$/, "").trim();
      if (!/[A-Za-z\u4e00-\u9fff]{2,}/.test(jina)) return;
      if (!sahihi) hakiki++;
      items.push({ jina: jina.slice(0, 80), idadi: q, bei: bei, aina: /charger|cable|case|cover|earphone|headset|power\s*bank|speaker|battery|chaja|waya|充电|数据线|耳机|壳|膜|音箱|电池/i.test(jina) ? "acc" : "simu" });
    });
    var yote = mistari.join("\n"), v = vichwaVyaInvoice(mistari.map(function (l) { return [l]; }));
    var ct = yote.match(/(\d+)\s*(?:cartons?|ctns?|箱)/i) || yote.match(/(?:cartons?|ctns?|箱数)\s*[:：]?\s*(\d+)/i), uz = yote.match(/(\d+(?:\.\d+)?)\s*(kgs?|cbm)\b/i);
    if (ct) v.katoni = ct[1];
    if (uz) v.uzito = uz[1] + " " + uz[2];
    v.njia = /by\s*sea|sea\s*freight|海运/i.test(yote) ? "bahari" : /by\s*air|air\s*freight|空运/i.test(yote) ? "anga" : "";
    v.sarafu = /¥|￥|RMB|CNY|元/i.test(yote) ? "CNY" : /USD|US\$|\$/i.test(yote) ? "USD" : /[\u4e00-\u9fff]/.test(yote) ? "CNY" : "";
    var ms = yote.match(/(?:payment(?:\s*terms?)?|付款方式)\s*[:：]\s*([^\n]{2,80})/i), mz = yote.match(/(?:shipping\s*mark|tracking(?:\s*(?:no|number))?\.?|唛头|运单号)\s*[:：#]\s*([A-Z0-9][A-Z0-9\/_-]{2,30})/i);
    var eta = yote.match(/(?:\bETA\b|arrival(?:\s*date)?|预计到达)\s*[:：]?\s*(20\d\d)\s*[-\/.年]\s*(\d{1,2})\s*[-\/.月]\s*(\d{1,2})/i);
    if (ms) v.masharti = ms[1].trim();
    if (mz) v.mzigo = mz[1];
    if (eta) v.tarehe = eta[1] + "-" + ("0" + eta[2]).slice(-2) + "-" + ("0" + eta[3]).slice(-2);
    if (v.sarafu === "CNY") items.forEach(function (x) { if (x.bei < 15) x.aina = "acc"; });   /* bei ndogo hivi si simu */
    v.items = items.slice(0, 100); v.hakiki = hakiki; v.jumla = jumla; v.nauli = nauli;
    return v;
  }
  function pichaNdogo(file, max, ubora) {
    return new Promise(function (ok, no) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () { var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", ubora)); };
      img.onerror = function () { no(new Error("picha")); };
      img.src = url;
    });
  }
  function odaFomu(o, faili) {
    var RASIMU = "ton_oda_rasimu", rs = null;
    if (!o) { try { rs = JSON.parse(localStorage.getItem(RASIMU)); } catch (e) {} }
    var d = o ? o.data : rs || { sarafu: "USD", items: [{}] }, items = list(d.items).map(function (x) { return Object.assign({ aina: "simu" }, x); });
    function f(id, label, val, num) { return "<small>" + label + '</small><input id="od_' + id + '" ' + (num ? 'type="number" inputmode="decimal" step="any" min="0"' : 'type="text"') + ' value="' + esc(val == null ? "" : val) + '">'; }
    dirisha(o ? "✏️ " + o.no : "➕ Oda mpya", '<div style="display:flex;justify-content:flex-end;margin-bottom:8px"><label style="background:#fea005;color:#000;font-weight:900;border-radius:10px;padding:12px 16px">📎 Chagua invoice<input id="od_xl" type="file" accept=".xlsx,.csv,.txt,image/*,application/pdf" style="display:none"></label></div><div id="od_somo"></div><div id="od_items"></div><div class="it">' + f("supplier", "Supplier", d.supplier) + f("mawasiliano", "Simu / WeChat / WhatsApp ya supplier", d.mawasiliano) + f("ankara", "Namba ya ankara", d.ankara) +
      '<small>Sarafu uliyolipia</small><select id="od_sarafu">' + ["USD", "CNY", "TZS"].map(function (c) { return "<option" + (c === d.sarafu ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select>" +
      f("kiwango", "1 ya sarafu hiyo = TSh ngapi? (kwa TZS andika 1)", d.kiwango, 1) + '<div id="od_rate" style="font-size:13px"></div></div><div class="it" id="od_jumla"></div><div class="it">' +
      f("usafiri", "Nauli (TSh). Kama imeunganishwa na kodi, andika yote hapa", d.usafiri, 1) + f("ushuru", "Kodi / forodha (TSh), kama ni tofauti", d.ushuru, 1) + f("mengine", "Gharama nyingine (TSh)", d.mengine, 1) +
      f("mzigo", "Namba ya mzigo (Silent Ocean)", d.mzigo) + '<small>Tarehe ya invoice</small><input id="od_tarehe_invoice" type="date" value="' + esc(d.tarehe_invoice || "") + '"><small>Inatarajiwa kufika</small><input id="od_tarehe" type="date" value="' + esc(d.tarehe || "") + '"><small>Njia ya usafiri</small><select id="od_njia"><option value="bahari">🚢 Bahari</option><option value="anga"' + (d.njia === "anga" ? " selected" : "") + ">✈️ Anga</option></select>" + f("katoni", "Idadi ya katoni", d.katoni, 1) + f("uzito", "Uzito (kg) au CBM", d.uzito) + f("masharti", "Masharti ya malipo (mfano 30% kwanza)", d.masharti) + "</div>" +
      '<div class="it"><b>Nyaraka ulizonazo</b>' + NYARAKA.map(function (x) { return '<label style="display:block;padding:4px 0"><input type="checkbox" data-n="' + x[0] + '" style="width:auto"' + ((d.nyaraka || {})[x[0]] ? " checked" : "") + "> " + x[1] + "</label>"; }).join("") + "</div>" +
      (o ? "" : '<div class="it"><label><input type="checkbox" id="od_jaribio" style="width:auto"> 🧪 Hii ni ya JARIBIO (haigusi stoku)</label></div>') +
      '<div id="sk_msg"></div><button type="button" class="big" id="od_save">💾 Hifadhi oda yote</button>');
    function soma() { items.forEach(function (x, i) { ["jina", "idadi", "bei", "aina"].forEach(function (k) { var el = document.querySelector('[data-r="' + i + '"][data-k="' + k + '"]'); if (el) x[k] = el.value.trim(); }); }); }
    function sanduku(x, i) {
        return '<div class="it"><small>Aina ya bidhaa</small><select data-r="' + i + '" data-k="aina"><option value="simu"' + (x.aina === "simu" ? " selected" : "") + '>📱 Simu</option><option value="acc"' + (x.aina === "acc" ? " selected" : "") + '>🎧 Accessory / kifaa</option></select><small>Jina la bidhaa</small><input data-r="' + i + '" data-k="jina" placeholder="Jina la bidhaa" value="' + esc(x.jina || "") + '" style="margin-top:6px"><div class="r" style="flex-wrap:nowrap"><small style="flex:1">Kiasi (idadi)</small><small style="flex:1">Bei kwa kimoja</small></div><div class="r" style="flex-wrap:nowrap"><input data-r="' + i + '" data-k="idadi" type="number" inputmode="numeric" placeholder="Idadi" value="' + esc(x.idadi || "") + '"><input data-r="' + i + '" data-k="bei" type="number" inputmode="decimal" step="any" placeholder="Bei ya moja" value="' + esc(x.bei || "") + '"></div><div data-tz="' + i + '" style="font-weight:900"></div></div>';
    }
    var sasa = o ? 0 : Math.max(0, items.length - 1);   /* bidhaa inayoonekana kwenye sanduku moja */
    function leo() { return new Date().toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Dar_es_Salaam" }); }
    function hifadhiOda() {
      if (o || !$("od_kiwango")) return;
      var z = { items: items.filter(function (x) { return x.jina || x.idadi || x.bei; }) };
      ["supplier", "mawasiliano", "ankara", "sarafu", "kiwango", "usafiri", "ushuru", "mengine"].forEach(function (k) { z[k] = $("od_" + k).value; });
      if (!z.items.length && !z.supplier) return;
      z.items.push({ aina: "simu" });
      try { localStorage.setItem(RASIMU, JSON.stringify(z)); } catch (e) {}
    }
    function chora() {
      if (!items.length) items.push({ aina: "simu" });
      sasa = Math.max(0, Math.min(sasa, items.length - 1));
      var zingine = items.map(function (x, i) { return i === sasa || !x.jina ? "" : '<div data-fungua="' + i + '" style="padding:7px 0;border-top:1px solid rgba(255,255,255,.15)">' + (x.imehifadhiwa ? "✅ " : "⬜ ") + (i + 1) + ". " + esc(x.jina) + " · " + esc(x.idadi || 0) + " × " + esc(x.bei || 0) + (x.imehifadhiwa ? "<br><small>Imehifadhiwa " + esc(x.imehifadhiwa) + "</small>" : "") + "</div>"; }).join("");
      $("od_items").innerHTML = "<b>Bidhaa " + (sasa + 1) + " ya " + items.length + "</b>" + sanduku(items[sasa], sasa) +
        '<div class="r" style="flex-wrap:nowrap">' + (sasa ? '<button type="button" id="od_nyuma">⬅</button>' : "") + '<button type="button" class="big" id="od_next">✔ Hifadhi, leta nyingine</button></div>' +
        (zingine ? '<div class="it"><b>Zilizohifadhiwa (gusa kurekebisha)</b>' + zingine + "</div>" : "") +
        (!o && zingine ? '<button type="button" id="od_safisha">🗑️ Anza oda mpya</button>' : "");
      if ($("od_safisha")) $("od_safisha").onclick = function () { if (!confirm("Ufute oda hii ambayo haijatumwa?")) return; try { localStorage.removeItem(RASIMU); } catch (e) {} odaFomu(null); };
      $("od_next").onclick = function () {
        soma();
        var x = items[sasa];
        if (!x.jina || !(Number(x.idadi) > 0) || !(Number(x.bei) > 0)) { ujumbe("Jaza jina, idadi na bei kwanza.", false); return; }
        x.imehifadhiwa = leo();
        if (sasa === items.length - 1) items.push({ aina: x.aina });
        sasa++; chora(); jumla(); ujumbe("✅ Imehifadhiwa " + x.imehifadhiwa, true);
      };
      if ($("od_nyuma")) $("od_nyuma").onclick = function () { soma(); sasa--; chora(); jumla(); };
      [].forEach.call(document.querySelectorAll("#od_items [data-fungua]"), function (el) { el.onclick = function () { soma(); sasa = +el.getAttribute("data-fungua"); chora(); jumla(); }; });
    }
    function jumla() {
      soma();
      var v = items.reduce(function (a, x) { return a + (Number(x.idadi) || 0) * (Number(x.bei) || 0); }, 0), k = Number($("od_kiwango").value) || 0, c = $("od_sarafu").value;
      items.forEach(function (x, i) { var el = document.querySelector('[data-tz="' + i + '"]'); if (el) el.textContent = "Hela ya Kitanzania: " + (k ? tzs(Math.round((Number(x.idadi) || 0) * (Number(x.bei) || 0) * k)) : "andika rate juu"); });
      var z = ["usafiri", "ushuru", "mengine"].reduce(function (a, i) { return a + (Number($("od_" + i).value) || 0); }, 0);
      $("od_jumla").innerHTML = "Bidhaa: <b>" + (c === "CNY" ? "RMB" : c) + " " + v.toLocaleString("en-US") + "</b><br>Kwa Kitanzania: <b>" + (k ? tzs(Math.round(v * k)) : "andika rate juu") + "</b><br>Nauli, kodi na nyingine: <b>" + tzs(z) + "</b><br>Gharama yote: <b>" + (k ? tzs(Math.round(v * k + z)) : "-") + "</b>";
      hifadhiOda();
    }
    var rateYangu = !!(o || (rs && rs.kiwango));   /* rate uliyoandika au iliyohifadhiwa haibadilishwi yenyewe */
    function rate() {
      var c = $("od_sarafu").value, box = $("od_rate"), el = $("od_kiwango");
      if (c === "TZS") { el.value = 1; box.textContent = ""; jumla(); return; }
      box.textContent = "Inaleta rate...";
      leteRate(c).then(function (r) {
        if ($("od_kiwango") !== el || $("od_sarafu").value !== c) return;
        if (!rateYangu) el.value = r.v;
        box.innerHTML = "📈 Rate ya soko: <b>1 " + (c === "CNY" ? "RMB" : c) + " = TSh " + r.v.toLocaleString("en-US") + "</b><br>ya " + esc(lini(r.siku)) + '. Kama ulilipa rate nyingine, iandike juu.<br><a href="https://www.exchangerate-api.com" target="_blank" rel="noopener" style="color:#93c5fd">Rates By Exchange Rate API</a>';
        jumla();
      }, function () { if ($("od_kiwango") === el) box.textContent = "Rate haikupatikana. Iandike mwenyewe."; });
    }
    function weka(rows, chanzo) {
      var mpya = bidhaaZaInvoice(rows);
      if (!mpya.length) { $("od_somo").innerHTML = "<b>⚠️ Sikuweza kusoma bidhaa. Hakikisha kuna jina, idadi na bei.</b>"; return; }
      soma();
      items = items.filter(function (x) { return x.jina || x.idadi || x.bei; }).concat(mpya);
      sasa = items.length - mpya.length;
      if (/¥|￥|RMB|CNY|元|[\u4e00-\u9fff]/i.test(chanzo)) { $("od_sarafu").value = "CNY"; rate(); }
      chora(); jumla();
      $("od_somo").innerHTML = "<b>✅ Bidhaa " + mpya.length + " zimeingia. Zihakiki chini kabla ya kuhifadhi.</b>";
    }
    var pichaYaAnkara = "", onyoAI = "";
    function jazaVichwa(v) {   /* inajaza sehemu zilizo tupu tu */
      ["supplier"].forEach(function (k) { if (v[k] && $("od_" + k) && !$("od_" + k).value.trim()) $("od_" + k).value = String(v[k]).slice(0, 100); });
    }
    function ingiza(v) {
      jazaVichwa(v); soma();
      items = items.filter(function (x) { return (!x.imesomwa || x.imehifadhiwa) && (x.jina || x.idadi || x.bei); }).concat(v.items.map(function (x) { x.imesomwa = 1; return x; }));
      sasa = Math.max(0, items.length - v.items.length);
      if (v.sarafu) { $("od_sarafu").value = v.sarafu; rate(); }
      chora(); jumla();
      var h = v.items.reduce(function (a, x) { return a + x.idadi * x.bei; }, 0);
      $("od_somo").innerHTML = onyoAI + (v.items.length ? "<b>✅ Bidhaa " + v.items.length + " zimeingia. Linganisha kila mstari na invoice.</b>" +
        (v.hakiki ? "<br><b>⚠️ Mistari " + v.hakiki + " haikuweza kuthibitishwa kwa hesabu.</b>" : "") +
        (v.jumla > 0 && Math.abs(h - v.jumla) > 1 && Math.abs(h + (v.nauli || 0) - v.jumla) > 1 ? "<br><b>⚠️ Jumla ya invoice (" + v.jumla.toLocaleString("en-US") + ") hailingani na mistari (" + h.toLocaleString("en-US") + ").</b>" : "")
        : "<b>⚠️ Sikuweza kusoma bidhaa. Piga picha iliyo wazi, iliyonyooka, au tuma PDF/Excel.</b>");
    }
    function somaNdani(kazi) {
      var box = $("od_somo");
      function onyesha(t) { if ($("od_somo") === box) box.innerHTML = "<b>📖 " + t + "</b><br><small>Inasomwa ndani ya simu yako. Usifunge ukurasa huu.</small>"; }
      onyesha("Inaandaa msomaji... (mara ya kwanza inachukua muda)");
      maendeleo = function (m) { if (m && m.status) onyesha((m.status === "recognizing text" ? "Inasoma invoice " : "Inaandaa msomaji ") + Math.round((m.progress || 0) * 100) + "%"); };
      kazi().then(function (t) { if ($("od_somo") === box) ingiza(changanuaMaandishi(t)); },
        function (e) { console.warn("invoice", e); if ($("od_somo") === box) box.innerHTML = "<b>⚠️ Imeshindikana kusoma. Angalia mtandao, kisha chagua invoice tena.</b>"; });
    }
    function somaAI(aina, pata, akiba) {   /* AI ya server (HQ pekee); ikishindikana, kisomaji cha simu */
      var box = $("od_somo");
      onyoAI = "";
      box.innerHTML = "<b>📖 AI inasoma invoice... usifunge ukurasa huu.</b>";
      function rudiSimu(kosa) {
        if ($("od_somo") !== box) return;
        console.warn("AI haikusoma", kosa);
        onyoAI = "<small>Imesomwa na simu yako. Linganisha na invoice.</small><br>";
        akiba();
      }
      pata().then(function (url) { return B.fn("soma-invoice", { aina: aina, data: String(url).split(",")[1] }); }).then(function (r) {
        var j = r && r.data, v = j && j.invoice;
        if (!v || !list(v.items).length) return rudiSimu((j && j.kosa) || "Haipatikani kwa sasa.");
        if ($("od_somo") !== box) return;
        v.items = list(v.items).map(function (x) { return { jina: String(x.jina || "").slice(0, 80), idadi: Math.round(namba(x.idadi)), bei: namba(x.bei), aina: x.aina === "simu" ? "simu" : "acc" }; }).slice(0, 100);
        v.nauli = namba(v.nauli); v.jumla = namba(v.jumla); v.hakiki = 0;
        ingiza(v);
      }, function () { rudiSimu("Hakuna mtandao."); });
    }
    function somaFaili(f) {
      if (/^image\//.test(f.type)) {
        pichaNdogo(f, 1200, 0.6).then(function (u) { pichaYaAnkara = u; });
        somaAI("image/jpeg", function () { return pichaNdogo(f, 2200, 0.9); }, function () { somaNdani(function () {
          return pichaNdogo(f, 2200, 0.95).then(function (u) {
            return bilaMistari(u).then(somaPicha).then(function (t) { return changanuaMaandishi(t).items.length ? t : somaPicha(u); });
          });
        }); });
        return;
      }
      if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
        if (f.size > 8e6) { $("od_somo").textContent = "PDF ni kubwa mno."; return; }
        var akiba = function () { somaNdani(function () { return f.arrayBuffer().then(somaPdf); }); };
        if (f.size > 4e6) { akiba(); return; }
        somaAI("application/pdf", function () { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(f); }); }, akiba); return;
      }
      if (f.size > 3e6) { $("od_somo").textContent = "Faili ni kubwa mno."; return; }
      var excel = /\.xlsx$/i.test(f.name);
      (excel ? f.arrayBuffer().then(somaExcel) : f.text().then(function (t) { return mistariYaMaandishi(/\.csv$/i.test(f.name) ? t.replace(/,/g, "\t") : t); }))
        .then(function (rows) { jazaVichwa(vichwaVyaInvoice(rows)); weka(rows, rows.map(function (r) { return r.join(" "); }).join(" ")); }, function () { $("od_somo").innerHTML = "<b>⚠️ Faili halisomeki. Tuma .xlsx, au bandika mistari.</b>"; });
    }
    $("od_xl").onchange = function () { var f = this.files[0]; this.value = ""; if (f) somaFaili(f); };
    chora(); jumla(); rate();
    $("sk").oninput = function (e) { if (e.target.id === "od_kiwango") rateYangu = !!e.target.value; if (e.target.id !== "od_bandika" && e.target.type !== "file") jumla(); };
    $("sk").onchange = function (e) { if (e.target.id === "od_sarafu") { if (!o) rateYangu = false; rate(); } if (e.target.tagName === "SELECT") jumla(); };
    if (faili) somaFaili(faili);
    $("od_save").onclick = function () {
      soma(); var btn = this, p = {};
      ["supplier", "mawasiliano", "ankara", "sarafu", "kiwango", "usafiri", "ushuru", "mengine", "mzigo", "tarehe", "tarehe_invoice", "njia", "katoni", "uzito", "masharti"].forEach(function (k) { p[k] = $("od_" + k).value.trim(); });
      ["kiwango", "usafiri", "ushuru", "mengine"].forEach(function (k) { p[k] = Number(p[k]) || 0; });
      p.items = items.filter(function (x) { return x.jina || x.idadi || x.bei; }).map(function (x) { return { aina: x.aina, jina: x.jina, idadi: Number(x.idadi) || 0, bei: Number(x.bei) || 0 }; });
      p.nyaraka = {}; [].forEach.call(document.querySelectorAll("#sk [data-n]"), function (c) { p.nyaraka[c.getAttribute("data-n")] = c.checked; });
      if (!o) p.jaribio = $("od_jaribio").checked;
      btn.disabled = true;
      var id = o ? o.id : null;
      B.rpc("owner_oda_tenda", { p_id: id, p_tendo: o ? "hariri" : "mpya", p: p }).then(function (r) {
        if (r.error) { btn.disabled = false; ujumbe(r.error.message, false); return; }
        if (!o) { try { localStorage.removeItem(RASIMU); } catch (e) {} }
        if (pichaYaAnkara && pichaYaAnkara.length < 390000) { tenda(r.data, "picha", { picha: pichaYaAnkara }, function () { fungua1(r.data); }); return; }
        fungua1(r.data);
      }, function () { btn.disabled = false; ujumbe("Hakuna mtandao.", false); });
    };
  }
  function fungua1(id) {
    B.rpc("owner_oda_orodha", {}).then(function (r) { var o = list(r.data).filter(function (x) { return x.id === id; })[0]; if (o) odaMoja(o); else odaOrodha(); }, odaOrodha);
  }
  function pungua(file, done) {   /* picha ndogo ya ankara */
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () { var k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); done(c.toDataURL("image/jpeg", 0.65)); };
    img.onerror = function () { ujumbe("Picha haisomeki.", false); };
    img.src = url;
  }
  function odaMoja(o) {
    var d = o.data, wazi = o.status !== "imepokelewa" && o.status !== "imesitishwa", n = HATUA.map(function (x) { return x[0]; }).indexOf(o.status);
    var lipwa = list(d.malipo).reduce(function (a, m) { return a + Number(m.kiasi); }, 0), jumla = Math.round(thamani(d));
    dirisha("🚢 " + o.no + (o.jaribio ? " 🧪" : ""), '<div class="it">' + HATUA.map(function (x, i) { return '<div style="padding:3px 0;opacity:' + (i <= n ? 1 : .4) + '">' + (i <= n ? "●" : "○") + " " + x[1] + "</div>"; }).join("") + (o.status === "imesitishwa" ? "<b>⛔ Imesitishwa</b>" : "") + "</div>" +
      '<div class="it"><b>' + esc(d.supplier) + "</b><br><small>Ankara " + esc(d.ankara) + (d.tarehe_invoice ? " ya " + esc(d.tarehe_invoice) : "") + (d.mzigo ? " · mzigo " + esc(d.mzigo) : "") + (d.tarehe ? " · inatarajiwa " + esc(d.tarehe) : "") + (d.mawasiliano ? "<br>📱 " + esc(d.mawasiliano) : "") + "<br>" + (d.njia === "anga" ? "✈️ Anga" : "🚢 Bahari") + (d.katoni ? " · katoni " + esc(d.katoni) : "") + (d.uzito ? " · " + esc(d.uzito) : "") + (d.masharti ? "<br>Masharti: " + esc(d.masharti) : "") + (imechelewa(o) ? "<br><b>⚠️ Mzigo umechelewa. Uliza Silent Ocean.</b>" : "") + "</small></div>" +
      '<div class="it"><b>Nyaraka</b>' + NYARAKA.map(function (x) { return "<br><small>" + ((d.nyaraka || {})[x[0]] ? "✅ " : "⬜ ") + x[1] + "</small>"; }).join("") + '</div><div class="r"><button type="button" id="od_po">🖨️ Hati ya oda (PO) kwa supplier</button></div>' +
      '<div class="it">' + list(d.items).map(function (i) { var t = i.zimefika; return "<div><b>" + esc(i.jina) + "</b><br><small>" + i.idadi + " × " + esc(d.sarafu) + " " + i.bei + " · gharama kamili " + tzs(gharama(d, i)) + " /pc" + (t != null ? "<br>Zimefika " + t + (t < i.idadi ? " ⚠️ pungufu " + (i.idadi - t) : t > i.idadi ? " · ziada " + (t - i.idadi) : " ✅") : "") + "</small></div>"; }).join("") + "</div>" +
      '<div class="it">Bidhaa: <b>' + tzs(jumla) + "</b><br>Usafiri, ushuru na nyingine: <b>" + tzs(ziada(d)) + "</b><br>Umelipa supplier: <b>" + tzs(lipwa) + "</b><br>Kinachobaki kwa supplier: <b>" + tzs(Math.max(0, jumla - lipwa)) + "</b>" + (d.maelezo_ya_kupokea ? "<br><small>" + esc(d.maelezo_ya_kupokea) + "</small>" : "") + "</div>" +
      '<div id="sk_msg"></div>' +
      (wazi ? '<div class="it"><small>Badilisha hatua</small><select id="od_h">' + HATUA.slice(0, 5).map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === o.status ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></div>" : "") +
      (o.status !== "imesitishwa" ? '<div class="it"><div class="r" style="flex-wrap:nowrap"><input id="od_lipa" type="number" inputmode="numeric" placeholder="Malipo mapya (TSh)"><button type="button" id="od_lipab">Andika</button></div><label style="display:block">📷 Picha ya ankara (' + o.picha + ' zipo)<input id="od_file" type="file" accept="image/*"></label><button type="button" id="od_ona">Ona picha</button><div id="od_pic"></div></div>' : "") +
      (wazi ? '<button type="button" class="big" id="od_fika">📦 Mzigo umefika: hesabu</button><div class="r"><button type="button" id="od_edit">✏️ Hariri</button><button type="button" id="od_stop">⛔ Sitisha oda</button></div>' : "") +
      (o.status === "imepokelewa" && !o.jaribio ? '<button type="button" class="big" data-s="1">📱 Skani simu ghalani</button><button type="button" class="big" data-s="0">🎧 Skani accessory ghalani</button><button type="button" class="big" data-gawa="1">📤 Gawa simu</button><button type="button" class="big" data-gawa="0">📤 Gawa accessory</button>' : "") +
      (o.status === "imepokelewa" && !o.jaribio ? '<button type="button" class="b-light" id="od_dai">📮 Fungua dai kwa supplier</button>' : "") +
      '<div class="r"><button type="button" id="od_back">⬅ Oda zote</button></div><div class="it"><b>Kumbukumbu</b>' + list(o.historia).map(function (h) { return "<br><small>" + esc(lini(h.wakati)) + " · " + esc(h.tendo) + (h.maelezo && h.maelezo.status ? " → " + esc(h.maelezo.status) : "") + (h.maelezo && h.maelezo.sababu ? " (" + esc(h.maelezo.sababu) + ")" : "") + "</small>"; }).join("") + "</div>");
    function upya() { fungua1(o.id); }
    $("od_back").onclick = odaOrodha;
    $("od_po").onclick = function () { hatiPO(o); };
    if ($("od_dai")) $("od_dai").onclick = function () {
      var p = list(d.items).filter(function (i) { return Number(i.zimefika) < Number(i.idadi); })[0];
      daiJipya({ supplier: d.supplier, oda: o.no, jina: p ? p.name || p.jina : "", idadi: p ? p.idadi - p.zimefika : "" });
    };
    if ($("od_h")) $("od_h").onchange = function () { tenda(o.id, "hatua", { status: this.value }, upya); };
    if ($("od_lipab")) $("od_lipab").onclick = function () { var v = Number($("od_lipa").value); if (!(v > 0)) return; if (!confirm("Uandike malipo ya " + tzs(v) + "? Hayafutiki.")) return; tenda(o.id, "malipo", { kiasi: v }, upya); };
    if ($("od_file")) $("od_file").onchange = function () { if (this.files[0]) pungua(this.files[0], function (u) { ujumbe("Inapakia picha...", true); tenda(o.id, "picha", { picha: u }, upya); }); };
    if ($("od_ona")) $("od_ona").onclick = function () { B.rpc("owner_oda_picha", { p_id: o.id }).then(function (r) { $("od_pic").innerHTML = list(r.data).filter(function (u) { return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u); }).map(function (u) { return '<img src="' + u + '" style="width:100%;border-radius:8px;margin-top:6px">'; }).join("") || "Hakuna picha."; }); };
    if ($("od_edit")) $("od_edit").onclick = function () { odaFomu(o); };
    if ($("od_stop")) $("od_stop").onclick = function () { var s = prompt("Sababu ya kusitisha oda:"); if (s) tenda(o.id, "hatua", { status: "imesitishwa", sababu: s }, upya); };
    if ($("od_fika")) $("od_fika").onclick = function () { odaHesabu(o); };
    [].forEach.call(document.querySelectorAll("#sk [data-gawa]"), function (g) { g.onclick = function () { kabidhi(g.getAttribute("data-gawa") === "1"); }; });
    [].forEach.call(document.querySelectorAll("#sk [data-s]"), function (b) {
      b.onclick = function () {   /* supplier, ankara na gharama kamili zinajazwa zenyewe */
        var simu = b.getAttribute("data-s") === "1", r;
        gawaRasimu("ton_skana_hq_" + B.hq);
        var KEY = "ton_skana_hq_" + B.hq + (simu ? "_s" : "_a");
        try { r = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        r = r || { items: [] };
        if (r.items.length && (r.inv !== d.ankara || r.sup !== d.supplier)) { ujumbe("Kuna rasimu ya mzigo mwingine. Imalize kwanza kwenye “Pokea”.", false); return; }
        r.sup = d.supplier; r.inv = d.ankara; r.bei = {};
        list(d.items).forEach(function (i) { r.bei[low(i.jina)] = gharama(d, i); });
        try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {}
        ingiza("hq", simu);
      };
    });
  }
  function odaHesabu(o) {
    var d = o.data;
    dirisha("📦 Hesabu: " + o.no, '<div class="it">Hesabu kwa mikono yako kisha andika zilizofika. Ukithibitisha, oda inafungwa.</div>' +
      list(d.items).map(function (i, n) { return '<div class="it"><b>' + esc(i.jina) + "</b><br><small>Uliagiza " + i.idadi + '</small><input type="number" inputmode="numeric" min="0" data-z="' + n + '" placeholder="Zimefika ngapi?"></div>'; }).join("") +
      '<input id="od_m" placeholder="Maelezo: pungufu, zilizoharibika..."><div id="sk_msg"></div><button type="button" class="big" id="od_ok">✅ Thibitisha</button><div class="r"><button type="button" id="od_back">⬅ Rudi</button></div>');
    $("od_back").onclick = function () { odaMoja(o); };
    var armed = 0;
    $("od_ok").onclick = function () {
      var z = [].map.call(document.querySelectorAll("#sk [data-z]"), function (el) { return el.value.trim(); });
      if (z.some(function (v) { return !/^\d+$/.test(v); })) { ujumbe("Andika idadi kwa kila bidhaa (hata 0).", false); return; }
      if (Date.now() - armed > 5000) { armed = Date.now(); this.textContent = "Gusa tena: hesabu haitabadilishwa"; return; }
      tenda(o.id, "pokea", { zimefika: z.map(Number), maelezo: $("od_m").value.trim() }, function () { fungua1(o.id); });
    };
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-china]")) { e.preventDefault(); e.stopPropagation(); odaOrodha(); } }, true);

  /* mpokeaji: anaona mzigo na kuthibitisha */
  var imeonyeshwa = {};
  function pokeaWangu(rows) {
    var m = rows[0]; if (!m) return;
    dirisha("📦 Umekabidhiwa Mzigo", '<div id="sk_doc"><div><b>' + esc(m.no) + "</b> · " + esc(lini(m.created_at)) + "</div><hr>" + mistari(m) + "<hr><div>Jumla: <b>" + m.total_qty + ' pc</b></div></div><div id="sk_msg"></div><button type="button" class="big" id="sk_ndiyo">✅ Nimepokea zote</button><input id="sk_why" placeholder="Kama kuna tofauti, andika hapa" style="margin-top:8px"><div class="r"><button type="button" id="sk_hapana">⚠️ Kuna tofauti</button></div>');
    function jibu(sawa) {
      var why = $("sk_why").value.trim();
      if (!sawa && why.length < 3) { ujumbe("Andika tofauti uliyoona.", false); return; }
      B.rpc("staff_mizigo_jibu", { p_token: B.token(), p_id: m.id, p_sawa: sawa, p_maelezo: why || null }).then(function (r) {
        if (r.error) { ujumbe("Imeshindikana. Jaribu tena.", false); return; }
        funga(); B.notice(sawa ? "✅ Umethibitisha kupokea " + m.total_qty + " pc." : "⚠️ HQ itaona tofauti uliyoandika."); if (rows.length > 1) pokeaWangu(rows.slice(1));
      }, function () { ujumbe("Hakuna mtandao.", false); });
    }
    $("sk_ndiyo").onclick = function () { jibu(true); };
    $("sk_hapana").onclick = function () { jibu(false); };
  }
  var inaangalia = false;
  function angaliaMizigo() {   /* mzigo mpya: unaingia kwenye stoku yake na kuonekana ndani ya sekunde chache */
    if (inaangalia || document.hidden || !B.token || !B.token()) return;
    inaangalia = true;
    B.rpc("staff_mizigo", { p_token: B.token() }).then(function (r) {
      inaangalia = false;
      var rows = list(r && r.data).filter(function (m) { return !imeonyeshwa[m.id]; });
      if (!rows.length) return;
      window.dispatchEvent(new Event("online"));   /* index.html inavuta stoku mpya sasa hivi (teamSync) */
      if ($("sk")) return;   /* yuko kwenye skrini nyingine: ataonyeshwa akiifunga */
      rows.forEach(function (m) { imeonyeshwa[m.id] = 1; });
      pokeaWangu(rows);
    }, function () { inaangalia = false; });
  }
  setTimeout(angaliaMizigo, 2000); setInterval(angaliaMizigo, 5000);
  document.addEventListener("visibilitychange", angaliaMizigo);

  /* =================== KUUZA (DUKA / WAKALA) =================== */
  var FORM = {
    staff: { box: "staffPortalModal", phone: ["pt_phone_name_inp", "pt_phone_imei1_inp", "pt_phone_imei2_inp", "pt_phone_qty_inp", "pt_phone_price_inp"], acc: ["pt_acc_name_inp", "pt_acc_code1_inp", null, "pt_acc_qty_inp", "pt_acc_price_inp"] },
    shop: { box: "shopScanPortalModal", phone: ["sh_left_name_inp", "sh_left_code_inp", "sh_left_imei2_inp", "sh_left_qty_inp", "sh_left_price_inp"], acc: ["sh_right_name_inp", "sh_right_code_inp", null, "sh_right_qty_inp", "sh_right_price_inp"] }
  };
  function uza(who, simu) {
    function weka(p, code) {
      var f = FORM[who][simu ? "phone" : "acc"], sh = sehemu(code || "");
      var v = [p.name, sh[0], sh[1] || "", who === "staff" && !simu ? "" : 1, who !== "staff" && Number(p.sell_price) > 0 ? p.sell_price : ""];   /* wakala anaandika bei aliyouzia */
      funga();
      var box = $(FORM[who].box), btn = box && box.querySelector('.sell-pick button[data-sell="' + (simu ? "phone" : "acc") + '"]');
      if (btn && box.getAttribute("data-sell") !== (simu ? "phone" : "acc")) btn.click();
      f.forEach(function (id, i) { if (id && $(id)) { $(id).value = v[i]; if (i !== 0) $(id).dispatchEvent(new Event("input", { bubbles: true })); } });
      if (simu) B.showPhones();   /* jina la simu lionekane */
      var juu = simu ? $((who === "staff" ? "pt" : "sh") + "_model_list") : $(f[0]);
      if (juu) juu.scrollIntoView({ block: "center" });
      lia(true); B.notice("✅ " + p.name + " imejazwa. " + (who === "staff" ? "Andika idadi, bei uliyouza na jina la mteja, kisha gusa Uza." : "Andika jina la mteja (na idadi ikizidi 1), kisha gusa Uza."));
    }
    function bidhaa() { return zangu(who).filter(function (p) { return B.isPhone(p) === simu && Number(p.stock_qty) > 0; }); }
    function chaguo(rows) {
      $("sk_list").innerHTML = rows.map(function (r, i) { return '<div class="it" data-k="' + i + '"><b>' + esc(r.p.name) + '</b><br><small>' + esc(r.code || "zilizopo " + r.p.stock_qty + " pc") + '</small></div>'; }).join("");
      $("sk_list").onclick = function (e) { var t = e.target.closest("[data-k]"); if (!t) return; var r = rows[t.dataset.k]; if (r.fungua) r.fungua(); else weka(r.p, r.code); };
    }
    function aina() {
      chaguo(bidhaa().map(function (p) {
        return { p: p, fungua: simu && zilizopo(p).length ? function () { chaguo(zilizopo(p).map(function (c) { return { p: p, code: c }; })); } : null };
      }));
    }
    function soma(code) {
      if (simu) {
        var zote = [];
        bidhaa().forEach(function (p) { zilizopo(p).forEach(function (e) { zote.push({ p: p, code: e }); }); });
        var hit = zote.filter(function (r) { return sehemu(r.code).indexOf(code) !== -1; });
        if (!hit.length && /^\d{4,8}$/.test(code)) hit = zote.filter(function (r) { return sehemu(r.code).some(function (x) { return x.slice(-code.length) === code; }); });
        if (hit.length === 1) return weka(hit[0].p, hit[0].code);
        if (hit.length) { chaguo(hit); ujumbe("Chagua simu sahihi.", true); return; }
        if (zilizouzwa()[code]) { lia(false); ujumbe("Simu hii TAYARI IMEUZWA.", false); return; }
        if (imeiSahihi(code)) {   /* stock ya zamani isiyo na IMEI: itambue kwa TAC */
          var n = ainaKwaTac(code), p = bidhaa().filter(function (p) { return p.name === n && zilizopo(p).length < Number(p.stock_qty); })[0];
          if (p) return weka(p, code);
          if (bidhaa().some(function (p) { return zilizopo(p).length < Number(p.stock_qty); })) { lia(false); ujumbe("IMEI haijaandikishwa. Gusa aina hapa chini.", false); chaguo(bidhaa().filter(function (p) { return zilizopo(p).length < Number(p.stock_qty); }).map(function (p) { return { p: p, code: code }; })); return; }
        }
        lia(false); ujumbe("Haipo kwenye stock yako: " + code, false);
      } else {
        var a = bidhaaKwaCode(code, bidhaa()) || bidhaa().filter(function (p) { return low(p.name) === low(code); })[0];
        if (a) return weka(a, code);
        lia(false); ujumbe("Haipo kwenye stock yako: " + code, false);
      }
    }
    skrini(simu ? "📱 Uza Simu" : "🎧 Uza Accessory", '<div class="r"><button type="button" id="sk_types">📋 Chagua aina</button></div>' +
      (simu ? '<small>Kamera ikikataa: andika tarakimu 4–6 za mwisho za IMEI.</small>' : ""), soma, simu);
    if (simu) kikundi = function (codes) {
      var ipo = codes.filter(function (c) {
        return bidhaa().some(function (p) { return zilizopo(p).some(function (e) { return sehemu(e).indexOf(c) !== -1; }); });
      })[0];
      soma(ipo || codes.filter(function (c) { return zilizouzwa()[c]; })[0] || codes[0]);
    };
    $("sk_types").onclick = aina;
  }

  /* =================== KUUZA (MSAMBAZAJI) =================== */
  function uzaSup(simu) {
    var pick = $("sup_cam_pick"); if (pick) pick.remove();
    function bidhaa() { return list(B.state().prods).filter(function (p) { return low(p.assigned_supplier_id) === low(B.supId()) && B.isPhone(p) === simu && Number(p.stock_qty) > 0; }); }
    function weka(p, code) {
      var kosa = B.supAdd(p.id, simu ? sehemu(code)[0] : "");
      if (kosa) { lia(false); ujumbe(kosa, false); return; }
      lia(true); funga();   /* kamera inajifunga; bidhaa inaonekana kwenye oda */
      B.notice("✅ " + p.name + " imeongezwa. Gusa Kamera kwa nyingine.");
      var juu = $("sup_order_card"); if (juu) { juu.style.scrollMarginTop = "80px"; juu.scrollIntoView({ block: "start" }); }   /* rudi mwanzoni */
    }
    function chagua(code) {   /* code haijaandikishwa: gusa bidhaa yake */
      var rows = bidhaa();
      $("sk_list").innerHTML = rows.map(function (p, i) { return '<div class="it" data-k="' + i + '"><b>' + esc(p.name) + '</b><br><small>zilizopo ' + esc(p.stock_qty) + ' pc</small></div>'; }).join("");
      $("sk_list").onclick = function (e) { var t = e.target.closest("[data-k]"); if (!t) return; $("sk_list").innerHTML = ""; weka(rows[t.dataset.k], code); };
    }
    function soma(code) {
      $("sk_list").innerHTML = "";
      if (!simu) {
        var a = bidhaaKwaCode(code, bidhaa()) || bidhaa().filter(function (p) { return low(p.name) === low(code); })[0];
        if (a) return weka(a, code);
        lia(false); ujumbe("Barcode haijaandikishwa. Gusa bidhaa yake hapa chini.", false); chagua(code); return;
      }
      var hit = [];
      bidhaa().forEach(function (p) { zilizopo(p).forEach(function (e) { if (sehemu(e).indexOf(code) !== -1) hit.push({ p: p, code: e }); }); });
      if (hit.length) return weka(hit[0].p, hit[0].code);
      if (zilizouzwa()[code]) { lia(false); ujumbe("Simu hii TAYARI IMEUZWA.", false); return; }
      if (imeiSahihi(code)) {   /* stock isiyo na IMEI iliyoandikishwa: itambue kwa TAC */
        var n = ainaKwaTac(code), q = bidhaa().filter(function (p) { return p.name === n && zilizopo(p).length < Number(p.stock_qty); })[0];
        if (q) return weka(q, code);
      }
      if (imeiSahihi(code) && bidhaa().length) { lia(false); ujumbe("IMEI haijaandikishwa. Gusa aina ya simu hapa chini.", false); chagua(code); return; }
      lia(false); ujumbe("Haipo kwenye stock yako: " + code, false);
    }
    skrini(simu ? "📱 Skani Simu za Oda" : "🎧 Skani Accessory", "", soma, simu);
    if (simu) kikundi = function (codes) { soma(codes[0]); };
  }

  /* ---------- ulinzi kabla ya kuuza: IMEI isiuzwe mara mbili ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-act="ptSellAgentPhoneItem"],[data-act="shSellLeftItem"]');
    if (!b) return;
    var who = b.getAttribute("data-act") === "shSellLeftItem" ? "shop" : "staff", f = FORM[who].phone;
    var name = ($(f[0]) || {}).value || "", code = (($(f[1]) || {}).value || "").trim(), qty = Number(($(f[3]) || {}).value || 1), why = "";
    if (!code) return;
    var u = zilizouzwa();
    var mwenye = zangu(who).filter(function (p) { return list(p.scanned_imeis).some(function (x) { return sehemu(x).indexOf(code) !== -1; }); })[0];
    if (u[code]) why = "IMEI hii tayari imeuzwa.";
    else if (qty > 1) why = "Ukiweka IMEI, idadi iwe 1.";
    else if (mwenye && low(mwenye.name) !== low(name)) why = "IMEI hii ni ya " + mwenye.name + ", si " + name + ".";
    if (why) { e.preventDefault(); e.stopImmediatePropagation(); lia(false); B.notice(why); }
  }, true);

  /* ---------- vitufe ---------- */
  var ACT = {
    smOpenAccScanner: function () { ingiza("sm", false); }, stOpenAccScanner: function () { ingiza("st", false); },
    shStartRightScan: function () { uza("shop", false); }, ptStartAgentAccScan: function () { uza("staff", false); }
  };
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-act],[data-sk]"); if (!b) return;
    var k = b.getAttribute("data-sk");
    if (k) { e.preventDefault(); e.stopPropagation(); var a = k.split(":"); if (a[0] === "in") ingiza(a[1], a[2] === "phone"); else if (a[1] === "sup") uzaSup(a[2] === "phone"); else uza(a[1], a[2] === "phone"); return; }
    var fn = ACT[b.getAttribute("data-act")]; if (fn) { e.preventDefault(); e.stopPropagation(); fn(); }
  }, true);
  function kitufe(mahali, sk, text) {
    if (!mahali) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "b-blue"; b.setAttribute("data-sk", sk); b.textContent = text; b.style.margin = "6px 0";
    mahali.insertAdjacentElement("afterend", b);
  }
  function head(id) { var el = $(id), box = el && el.closest(".sm-phone-box"); return box && box.querySelector(".box-head"); }
  /* HQ: Ongeza Simu na Ongeza Accessories zinajitegemea; kila moja na vitufe na historia yake */
  function kadi(box, simu) {
    var h = box && box.querySelector(".box-head"); if (!h) return;
    var neno = simu ? "Simu" : "Accessory", t = simu ? "phone" : "acc";
    var card = document.createElement("div");
    var chip = '<span style="flex:1;background:#eef2ff;border-radius:10px;padding:8px 2px">', big = 'type="button" class="b-blue" style="margin:8px 0 0;padding:17px 10px;font-size:16px;border-radius:16px" ';
    card.innerHTML = '<button ' + big + 'data-sk="in:hq:' + t + '">' + (simu ? "📥" : "🎧") + " Pokea " + neno + " (Ghala Kuu)</button>" +
      '<button ' + big.replace("b-blue", "b-green") + 'data-k="kbd">📤 Kabidhi ' + neno + "</button>" +
      '<div style="display:flex;gap:6px;font-size:11px;font-weight:800;text-align:center;color:#334155;margin-top:8px">' + chip + '1. Pokea<br>ghalani</span>' + chip + '2. Kabidhi<br>' + (simu ? "kwa IMEI" : "kwa idadi") + '</span>' + chip + '3. Mpokeaji<br>athibitishe</span></div>' +
      '<button type="button" data-k="kbdh" class="b-light" style="margin:8px 0 0">📋 Makabidhiano ya ' + neno + "</button>" +
      '<button type="button" data-k="hist" class="b-light" style="margin:8px 0 0">📚 ' + neno + " zilizopokelewa</button>" +
      '<button type="button" data-k="rudi" class="b-light" style="margin:8px 0 0">↩️ Rudisha ' + neno + " ghalani</button>" +
      '<button type="button" data-k="mbovu" class="b-light" style="margin:8px 0 0">🛠️ ' + neno + " mbovu</button>" +
      '<button type="button" data-k="hesabu" class="b-light" style="margin:8px 0 0">🔢 Hesabu stoku ya ' + neno + "</button>" +
      (simu ? '<button type="button" data-k="imei" class="b-light" style="margin:8px 0 0">🔎 Historia ya IMEI</button>' : "");
    var det = document.createElement("details"), sum = document.createElement("summary");
    sum.textContent = "✍️ Kuingiza kwa mkono (dharura)"; sum.style.cssText = "padding:10px 4px;font-weight:800;color:#64748b;font-size:13px";
    det.appendChild(sum);
    while (h.nextSibling) det.appendChild(h.nextSibling);
    det.style.display = "none";   /* stoku yote inaanzia Ghala Kuu */
    box.appendChild(card); box.appendChild(det);
    card.querySelector('[data-k="kbd"]').onclick = function () { kabidhi(simu); };
    card.querySelector('[data-k="kbdh"]').onclick = function () { makabidhiano(simu); };
    card.querySelector('[data-k="hist"]').onclick = function () { historia(simu); };
    card.querySelector('[data-k="rudi"]').onclick = function () { rudisha(simu); };
    card.querySelector('[data-k="hesabu"]').onclick = function () { hesabu(simu); };
    card.querySelector('[data-k="mbovu"]').onclick = function () { mbovuOrodha(simu); };
    if (simu) card.querySelector('[data-k="imei"]').onclick = historiaImei;
  }
  var simuH = head("sm_phone_model");
  kadi(simuH && simuH.closest(".sm-phone-box"), true);
  kadi(document.querySelector("#smPageOne .sm-acc-box"), false);
  var fichaSt = document.createElement("style");
  fichaSt.textContent = "[data-ghala-tu][data-ghala-tu]>:not([data-kab]){display:none!important}";
  document.head.appendChild(fichaSt);
  [[".sm-phone-box", true], [".sm-acc-box", false]].forEach(function (w) {
    var box = document.querySelector("#stPageOne " + w[0]); if (!box) return;
    var d = document.createElement("div"); d.setAttribute("data-kab", "");
    box.setAttribute("data-ghala-tu", "");
    d.innerHTML = '<button type="button" class="b-green" style="padding:17px 10px;font-size:16px;border-radius:16px">📤 Kabidhi ' + (w[1] ? "Simu" : "Accessory") + ' kutoka Ghala Kuu</button><div style="margin-top:8px;font-size:12px;font-weight:700;color:#475569">Mzigo mpya upokee kwanza Ghala Kuu, kisha umkabidhi wakala.</div>';
    box.appendChild(d);
    d.querySelector("button").onclick = function () { kabidhi(w[1], B.stAgent && B.stAgent()); };
  });
  [["staff", "staffPortalModal"], ["shop", "shopScanPortalModal"]].forEach(function (w) {
    var row = document.querySelector("#" + w[1] + " .sell-pick");
    kitufe(row, "out:" + w[0] + ":phone", "📷 Skani uza simu");
  });
  window.TON_SKANA = { ingiza: ingiza, uza: uza, funga: funga, kabidhi: function (aina, id) { kabidhi(undefined, String(id), aina); } };
})();
