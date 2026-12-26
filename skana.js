/* TON PHONE SKANA: kuingiza stock (HQ) na kuuza (duka / wakala). Inatumia TON_BRIDGE ya index.html. */
(function () {
  var B = window.TON_BRIDGE; if (!B || window.TON_SKANA) return;
  var $ = function (i) { return document.getElementById(i); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function low(s) { return String(s || "").trim().toLowerCase(); }
  function list(a) { return (a || []).filter(Boolean); }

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
    return list(B.state().prods).some(function (p) { return list(p.scanned_imeis).some(function (e) { return sehemu(e).indexOf(c) !== -1; }); }) || !!zilizouzwa()[c];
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
  var ac;
  function fungua() {   /* simu huruhusu sauti pale tu mtu anapogusa: iwashwe kwenye mguso */
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {}
  }
  document.addEventListener("pointerdown", function (e) {
    if (e.target && e.target.closest && e.target.closest('#sk,[data-sk],[data-act*="Scan"],.uza-cam')) fungua();
  }, true);
  function lia(ok) {
    try {
      fungua();
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = ok ? 1400 : 220; g.gain.value = 0.6; o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + (ok ? 0.18 : 0.45));
    } catch (e) {}
    try { navigator.vibrate(ok ? 60 : [120, 60, 120]); } catch (e) {}
  }

  /* ---------- kamera ---------- */
  var cam = null, camOn = false, seen = {}, pending = "", gen = 0;
  var kikundi = null, zoomT = 0, mwisho = 0;
  function zimaKamera() {
    clearInterval(zoomT); gen++; var c = cam; cam = null; camOn = false;
    if (c) try { c.stop().then(function () { c.clear(); }, function () {}); } catch (e) {}
  }
  function washaKamera(onCode, simu) {
    zimaKamera(); var my = gen;
    var yoteMoja = simu && !!window.BarcodeDetector;   /* Android: inaona barcode zote za boksi kwa pamoja */
    if (!window.Html5Qrcode) { ujumbe("Kamera haijapakia (angalia mtandao). Andika namba au tumia scanner.", false); return; }
    var F = window.Html5QrcodeSupportedFormats;
    var c = new window.Html5Qrcode("sk_cam", { verbose: false, experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      formatsToSupport: F && [F.QR_CODE, F.CODE_128, F.CODE_39, F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.ITF, F.DATA_MATRIX] });
    cam = c;
    c.start({ facingMode: "environment" }, {
      fps: 15,
      qrbox: function (w, h) { return { width: Math.floor(w * 0.9), height: Math.floor(Math.min(h * 0.4, 130)) }; },  /* fremu nyembamba: inasoma barcode moja */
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
      if (yoteMoja) somaBoksi(my, onCode);
      if (cap.torch) $("sk_torch").hidden = false;
      if (cap.zoom) {
        var z = $("sk_zoom"); z.hidden = false; z.min = cap.zoom.min; z.max = Math.min(cap.zoom.max, 6); z.step = cap.zoom.step || 0.1; z.value = cap.zoom.min;
        var kuza = function (v) { z.value = v; c.applyVideoConstraints({ advanced: [{ zoom: Number(v) }] }).catch(function () {}); };
        var mkono = false, hatua = [2, 3, 1], k = 0, base = Math.max(1, cap.zoom.min);
        z.oninput = function () { mkono = true; kuza(z.value); };
        kuza(Math.min(base * 1.5, z.max)); mwisho = Date.now();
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
    var det = new window.BarcodeDetector(), found = {}, start = 0;
    (function tena() {
      if (my !== gen) return;
      var v = document.querySelector("#sk_cam video");
      (v && v.readyState > 1 ? det.detect(v) : Promise.resolve([])).then(function (r) {
        if (my !== gen) return;
        var now = Date.now();
        r.forEach(function (x) {
          var c = String(x.rawValue).trim(), box = x.boundingBox, y = box.y + box.height / 2;
          if (!imeiSahihi(c) || y < v.videoHeight * 0.2 || y > v.videoHeight * 0.8) return;   /* boksi la jirani halihesabiwi */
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
      }, function () {}).then(function () { setTimeout(tena, 120); });
    })();
  }

  /* ---------- skrini ---------- */
  var css = document.createElement("style");
  css.textContent = "#sk{position:fixed;inset:0;z-index:2147483000;background:#06122e;color:#fff;overflow:auto;padding:10px;font-family:Arial,sans-serif}" +
    "#sk *{box-sizing:border-box}#sk .top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}#sk b{color:#fea005}" +
    "#sk button{width:auto;margin:0;border:1.5px solid #fea005;background:#000;color:#fea005;border-radius:10px;padding:10px 12px;font-weight:900;font-size:14px}" +
    "#sk button.on{background:#fea005;color:#000}#sk .r{display:flex;gap:6px;margin:6px 0;flex-wrap:wrap}" +
    "#sk input,#sk select{width:100%;margin:0;background:#fff!important;color:#000!important;border-radius:10px;border:0;padding:12px;font-size:16px}" +
    "#sk_cam{background:#000;border-radius:14px;overflow:hidden;min-height:60px}#sk_msg{padding:10px;border-radius:10px;font-weight:900;margin:6px 0;display:none}" +
    "#sk .it{background:#0d2250;border-radius:12px;padding:10px;margin:6px 0}#sk .it small{opacity:.8}#sk .big{width:100%;background:#15803d;border-color:#15803d;color:#fff;font-size:17px;padding:14px}";
  document.head.appendChild(css);
  function ujumbe(t, ok) { var m = $("sk_msg"); if (!m) return; m.style.display = "block"; m.style.background = ok ? "#15803d" : "#b91c1c"; m.textContent = t; }
  function funga() { kikundi = null; zimaKamera(); var s = $("sk"); if (s) s.remove(); }
  function skrini(title, extra, onCode, simu) {
    funga(); seen = {}; pending = "";
    var s = document.createElement("div"); s.id = "sk";
    s.innerHTML = '<div class="top"><b>' + esc(title) + '</b><button type="button" id="sk_x">✕ Funga</button></div>' + extra +
      '<div id="sk_cam"></div><div class="r"><button type="button" id="sk_torch" hidden>🔦 Tochi</button><input id="sk_zoom" type="range" hidden style="flex:1;padding:0"></div>' +
      '<div id="sk_msg"></div><div class="r" style="flex-wrap:nowrap"><input id="sk_in" type="text" autocomplete="off" placeholder="Andika namba / scanner ya Bluetooth"><button type="button" id="sk_go">OK</button></div><div id="sk_list"></div>';
    document.body.appendChild(s);
    var torch = false;
    $("sk_x").onclick = funga;
    $("sk_torch").onclick = function () { torch = !torch; this.className = torch ? "on" : ""; if (cam) cam.applyVideoConstraints({ advanced: [{ torch: torch }] }).catch(function () {}); };
    function tuma() { var v = $("sk_in").value.trim(); if (v) { $("sk_in").value = ""; onCode(v); } }
    $("sk_go").onclick = tuma;
    $("sk_in").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); tuma(); } };
    washaKamera(onCode, simu);
  }

  /* =================== KUINGIZA STOCK (HQ) =================== */
  function ingiza(wapi, simu) {
    var staff = wapi === "st", owner = staff ? B.stAgent() : B.smShop();
    if (!owner) { B.notice("Chagua wakala kwanza."); return; }
    var x = list(B.state()[staff ? "emps" : "branches"]).filter(function (e) { return e.id === owner; })[0];
    var KEY = "ton_skana_" + wapi + "_" + owner, d;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d || { items: [] };   /* rasimu: haipotei simu ikizima */
    var lock = "", pair = false, nusu = "";
    function hifadhiRasimu() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
    function majina(isPhone) {
      var m = {}; if (isPhone) list(B.state().phoneModels).forEach(function (p) { m[p.name] = 1; });
      list(B.state().prods).forEach(function (p) { if (B.isPhone(p) === isPhone) m[p.name] = 1; });
      return Object.keys(m).sort();
    }
    function bei(name, isPhone) {
      var p = list(B.state().prods).filter(function (p) { return B.isPhone(p) === isPhone && low(p.name) === low(name) && Number(p.sell_price) > 0; })[0];
      return p ? { buy: p.buy_price || "", sell: p.sell_price } : { buy: "", sell: "" };
    }
    function kundi(name, isPhone, code) {
      var it = d.items.filter(function (i) { return i.phone === isPhone && low(i.name) === low(name); })[0];
      if (!it) { var b = bei(name, isPhone); it = { name: name, phone: isPhone, imeis: [], codes: [], qty: 0, buy: b.buy, sell: b.sell }; d.items.unshift(it); }
      if (!isPhone && code && it.codes.indexOf(code) === -1) it.codes.push(code);
      return it;
    }
    function ulizaJina(code, isPhone, done) {
      zimaKamera();
      var m = $("sk_list");
      m.innerHTML = '<div class="it"><b>Bidhaa mpya</b><br><small>' + esc(code) + '</small><input id="sk_name" list="sk_names" placeholder="Jina la bidhaa (mfano Tecno 101 64GB)"><datalist id="sk_names">' +
        majina(isPhone).map(function (n) { return '<option value="' + esc(n) + '">'; }).join("") + '</datalist><div class="r"><button type="button" id="sk_ok">Sawa</button><button type="button" id="sk_no">Acha</button></div></div>';
      $("sk_name").focus(); lia(false);
      function rudi(n) { asking = false; chora(); washaKamera(soma, simu); if (n) done(n); }
      asking = true;
      $("sk_ok").onclick = function () { var n = $("sk_name").value.trim(); if (n) rudi(n); };
      $("sk_no").onclick = function () { rudi(""); };
    }
    var asking = false;
    function ongezaSimu(entry, name) { kundi(name, true).imeis.unshift(entry); hifadhiRasimu(); chora(); lia(true); ujumbe("✅ " + name, true); }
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
        var add = function (n) { var it = kundi(n, false, code); it.qty++; hifadhiRasimu(); chora(); lia(true); ujumbe("✅ " + n + ": " + it.qty, true); };
        if (lock || known) add(lock || known.name); else ulizaJina(code, false, add);
      }
    }
    function chora() {
      var jumla = 0;
      $("sk_list").innerHTML = d.items.map(function (it, i) {
        var n = it.phone ? it.imeis.length : it.qty; jumla += n;
        return '<div class="it"><div class="top"><span><b>' + esc(it.name) + '</b></span>' + (it.phone ? '<span><b>' + n + ' pc</b></span>' : '') + '</div>' +
          (it.phone ? '<small>' + it.imeis.slice(0, 3).map(esc).join("<br>") + '</small>' : '<small>Idadi</small><input type="number" inputmode="numeric" min="0" data-f="qty" data-i="' + i + '" value="' + n + '">') +
          '<div class="r" style="flex-wrap:nowrap"><input type="number" inputmode="numeric" data-f="buy" data-i="' + i + '" value="' + esc(it.buy) + '" placeholder="Bei ya kununua"><input type="number" inputmode="numeric" data-f="sell" data-i="' + i + '" value="' + esc(it.sell) + '" placeholder="Bei ya kuuza"></div>' +
          '<div class="r">' + (it.phone ? '<button type="button" data-undo="' + i + '">↶ Futa ya mwisho</button>' : '') + '<button type="button" data-del="' + i + '">🗑 Ondoa</button></div></div>';
      }).join("") + (d.items.length ? '<button type="button" class="big" id="sk_save">✅ Thibitisha (' + jumla + ' pc)</button>' : "");
      var s = $("sk_save"); if (s) s.onclick = thibitisha;
    }
    var armed = 0;
    function thibitisha() {
      if (nusu) { ujumbe("Kuna IMEI 1 inasubiri IMEI 2.", false); return; }
      var jumla = d.items.reduce(function (a, i) { return a + (i.phone ? i.imeis.length : Number(i.qty) || 0); }, 0);
      if (!jumla) return;
      if (Date.now() - armed > 5000) { armed = Date.now(); this.textContent = "Gusa tena kuweka " + jumla + " pc kwa " + (x ? x.name : "HQ"); return; }
      var st = B.state(), now = new Date().toISOString();
      d.items.forEach(function (it) {
        var n = it.phone ? it.imeis.length : Number(it.qty) || 0; if (n < 1) return;
        if (it.phone) B.registerModel(it.name);
        var p = list(st.prods).filter(function (p) {
          return B.isPhone(p) === it.phone && low(p.name) === low(it.name) && (staff ? low(p.assigned_emp_id) === low(owner) : String(p.branch_id) === String(owner) && !p.assigned_emp_id && !p.assigned_supplier_id);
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
      try { localStorage.removeItem(KEY); } catch (e) {}
      B.save(); funga(); B.refresh(); B.notice("✅ Stock ya " + jumla + " pc imewekwa kwa " + (x ? x.name : "HQ") + ".");
    }
    skrini((simu ? "📱 Simu" : "🎧 Accessory") + " → " + (x ? x.name : "HQ"),
      '<select id="sk_lock"><option value="">Aina: itambuliwe yenyewe</option>' + majina(simu).map(function (n) { return '<option>' + esc(n) + '</option>'; }).join("") + '</select>' +
      (simu ? (window.BarcodeDetector ? '<small>Weka IMEI zote mbili ndani ya kamera: zinahesabiwa simu moja.</small>' :
        '<div class="r"><button type="button" id="sk_pair">Skani IMEI zote 2: HAPANA</button></div><small>Kama ni HAPANA, skani IMEI 1 tu ya kila boksi.</small>') : ""), soma, simu);
    $("sk_lock").onchange = function () { lock = this.value; };
    if ($("sk_pair")) $("sk_pair").onclick = function () { pair = !pair; nusu = ""; this.textContent = "Skani IMEI zote 2: " + (pair ? "NDIYO" : "HAPANA"); this.className = pair ? "on" : ""; };
    if (simu) kikundi = function (codes) {
      if (asking) return;
      var wapya = [], yake = null;
      codes.forEach(function (c) {
        var found = false;
        d.items.forEach(function (it) { it.imeis.forEach(function (e, j) { if (sehemu(e).indexOf(c) !== -1) { yake = { it: it, j: j }; found = true; } }); });
        if (!found && !imeiImesajiliwa(c)) wapya.push(c);
      });
      if (!wapya.length) { lia(false); ujumbe("Simu hii tayari ipo.", false); return; }
      if (yake) {   /* IMEI 2 imeonekana baadaye: iunge kwenye simu ileile, usiongeze idadi */
        if (sehemu(yake.it.imeis[yake.j]).length < 2) { yake.it.imeis[yake.j] += "/" + wapya[0]; hifadhiRasimu(); chora(); ujumbe("IMEI 2 imeunganishwa.", true); }
        return;
      }
      var entry = wapya.join("/"), name = lock || ainaKwaTac(wapya[0]);
      if (!name) { var t = wapya[0].slice(0, 8), jr = d.items.filter(function (i) { return i.imeis.some(function (e) { return e.slice(0, 8) === t; }); }); if (jr.length === 1) name = jr[0].name; }
      if (name) ongezaSimu(entry, name); else ulizaJina(entry, true, function (n) { ongezaSimu(entry, n); });
    };
    $("sk_list").oninput = function (e) { var t = e.target; if (!t.dataset.f) return; d.items[t.dataset.i][t.dataset.f] = t.value; hifadhiRasimu(); };
    $("sk_list").onclick = function (e) {
      var t = e.target, ds = t.dataset || {};
      if (ds.undo != null) { d.items[ds.undo].imeis.shift(); if (!d.items[ds.undo].imeis.length) d.items.splice(ds.undo, 1); }
      else if (ds.del != null) d.items.splice(ds.del, 1); else return;
      hifadhiRasimu(); chora();
    };
    chora();
  }

  /* =================== KUUZA (DUKA / WAKALA) =================== */
  var FORM = {
    staff: { box: "staffPortalModal", phone: ["pt_phone_name_inp", "pt_phone_imei1_inp", "pt_phone_imei2_inp", "pt_phone_qty_inp", "pt_phone_price_inp"], acc: ["pt_acc_name_inp", "pt_acc_code1_inp", null, "pt_acc_qty_inp", "pt_acc_price_inp"] },
    shop: { box: "shopScanPortalModal", phone: ["sh_left_name_inp", "sh_left_code_inp", "sh_left_imei2_inp", "sh_left_qty_inp", "sh_left_price_inp"], acc: ["sh_right_name_inp", "sh_right_code_inp", null, "sh_right_qty_inp", "sh_right_price_inp"] }
  };
  function uza(who, simu) {
    function weka(p, code) {
      var f = FORM[who][simu ? "phone" : "acc"], sh = sehemu(code || "");
      var v = [p.name, sh[0], sh[1] || "", 1, Number(p.sell_price) > 0 ? p.sell_price : ""];
      funga();
      var box = $(FORM[who].box), btn = box && box.querySelector('.sell-pick button[data-sell="' + (simu ? "phone" : "acc") + '"]');
      if (btn && box.getAttribute("data-sell") !== (simu ? "phone" : "acc")) btn.click();
      f.forEach(function (id, i) { if (id && $(id)) { $(id).value = v[i]; if (i !== 0) $(id).dispatchEvent(new Event("input", { bubbles: true })); } });
      if ($(f[0])) $(f[0]).scrollIntoView({ block: "center" });
      lia(true); B.notice("✅ " + p.name + " imejazwa. Hakiki bei, kisha gusa Uza.");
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
    if (k) { e.preventDefault(); e.stopPropagation(); var a = k.split(":"); if (a[0] === "in") ingiza(a[1], a[2] === "phone"); else uza(a[1], a[2] === "phone"); return; }
    var fn = ACT[b.getAttribute("data-act")]; if (fn) { e.preventDefault(); e.stopPropagation(); fn(); }
  }, true);
  function kitufe(mahali, sk, text) {
    if (!mahali) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "b-blue"; b.setAttribute("data-sk", sk); b.textContent = text; b.style.margin = "6px 0";
    mahali.insertAdjacentElement("afterend", b);
  }
  function head(id) { var el = $(id), box = el && el.closest(".sm-phone-box"); return box && box.querySelector(".box-head"); }
  kitufe(head("sm_phone_model"), "in:sm:phone", "📷 Skani simu mfululizo");
  kitufe(head("st_sku"), "in:st:phone", "📷 Skani simu mfululizo");
  [["staff", "staffPortalModal"], ["shop", "shopScanPortalModal"]].forEach(function (w) {
    var row = document.querySelector("#" + w[1] + " .sell-pick");
    kitufe(row, "out:" + w[0] + ":phone", "📷 Skani uza simu");
  });
  window.TON_SKANA = { ingiza: ingiza, uza: uza, funga: funga };
})();
