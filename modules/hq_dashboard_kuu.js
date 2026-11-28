// Mfumo Mkuu wa HQ: Stoo Iliyopo, Mizigo Inayotoka, Maduka, Wakala, Kamisheni & Madeni
(function() {
  const HQ_MAIN_STOO_KEY = 'tonphone_hq_stoo_kuu_v1';
  const OUT_STOO_KEY = 'tonphone_hq_stoo_v1';
  const WAKALA_KEY = 'tonphone_wakala_mauzo_v1';
  const MALIPO_KAM_KEY = 'tonphone_malipo_kamisheni_v1';
  const MAUZO_DUKA_KEY = 'tonphone_maduka_nje_mauzo_v1';
  const MADENI_KEY = 'tonphone_hq_madeni_v1';
  const PUNGUZA_KEY = 'tonphone_hq_stoo_imetoka_v1';

  // Kitufe Kikuu cha HQ (Kimewekwa nafasi nzuri chini kulia)
  const btn = document.createElement('button');
  btn.innerHTML = '🏢 HQ KUU (Stoo & Ripoti)';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '515px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#111827',
    color: '#ffffff',
    border: '2px solid #f59e0b',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
    cursor: 'pointer'
  });

  // Dirisha Kuu la HQ
  const modal = document.createElement('div');
  Object.assign(modal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: '10000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '12px',
    boxSizing: 'border-box'
  });

  modal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:500px; border-radius:12px; padding:16px; max-height:90vh; overflow-y:auto; font-family:sans-serif; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:17px;">🏢 Mfumo Mkuu wa HQ</h3>
        <button id="close-hqkuu-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Menyu ya Vichupo 5 vya HQ -->
      <div style="display:flex; gap:5px; overflow-x:auto; padding-bottom:8px; margin-bottom:12px; border-bottom:1px solid #e5e7eb;">
        <button class="hqk-tab" data-tab="stoo-hq" style="background:#111827; color:#fff; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">📦 Stoo Iliyopo HQ</button>
        <button class="hqk-tab" data-tab="toa-mzigo" style="background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">🚚 Toa Mzigo (Nje)</button>
        <button class="hqk-tab" data-tab="salio-nje" style="background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">🏬 Stoo Maduka/Wakala</button>
        <button class="hqk-tab" data-tab="kamisheni" style="background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">💵 Kamisheni</button>
        <button class="hqk-tab" data-tab="madeni" style="background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">📋 Madeni Yote</button>
      </div>

      <!-- 1. STOO ILIYOPO HQ (MIZIGO INAYOINGIA NA SALIO LA HQ) -->
      <div id="hqk-tab-stoo-hq" class="hqk-section">
        <form id="hqk-in-form" style="display:flex; flex-direction:column; gap:8px; background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:12px;">
          <div style="font-weight:bold; font-size:13px;">+ Ingiza Mzigo Mpya Stoo Kuu ya HQ:</div>
          <input type="text" id="hqk-in-bidhaa" placeholder="Jina la Bidhaa (mfano: Chaja Type-C, Betri)" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <div style="display:flex; gap:8px;">
            <input type="number" id="hqk-in-idadi" placeholder="Idadi Iliyoingia (Pcs)" required min="1" style="width:45%; padding:9px; border:1px solid #d1d5db; border-radius:6px;">
            <input type="number" id="hqk-in-bei" placeholder="Bei ya Kimoja (TZS)" required min="1" style="width:55%; padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          </div>
          <button type="submit" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">Hifadhi Kwenye Stoo ya HQ</button>
        </form>
        <div id="hqk-main-summary" style="background:#ecfdf5; border:1px solid #a7f3d0; padding:10px; border-radius:8px; margin-bottom:10px; font-size:13px;"></div>
        <div id="hqk-main-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>

      <!-- 2. TOA MZIGO KUTOKA HQ KWENDA WAKALA AU DUKA LA NJE -->
      <div id="hqk-tab-toa-mzigo" class="hqk-section" style="display:none;">
        <form id="hqk-out-form" style="display:flex; flex-direction:column; gap:9px; background:#fff7ed; padding:11px; border-radius:8px; border:1px solid #fed7aa; margin-bottom:12px;">
          <div style="font-weight:bold; font-size:13px; color:#9a3412;">🚚 Toa Mzigo Kutoka HQ (Unapunguza Stoo ya HQ Otomatiki):</div>
          <select id="hqk-out-aina" style="padding:9px; border:1px solid #d1d5db; border-radius:6px; font-weight:bold;">
            <option value="Wakala">👤 Mpe Wakala wa Mauzo</option>
            <option value="Duka la Nje">🏬 Peleka Duka la Nje</option>
          </select>
          <input type="text" id="hqk-out-mlengwa" placeholder="Jina la Wakala au Duka la Nje" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="text" id="hqk-out-bidhaa" placeholder="Jina la Bidhaa (kama ilivyo kwenye stoo HQ)" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <div style="display:flex; gap:8px;">
            <input type="number" id="hqk-out-idadi" placeholder="Idadi Unayotoa (Pcs)" required min="1" style="width:45%; padding:9px; border:1px solid #d1d5db; border-radius:6px;">
            <input type="number" id="hqk-out-bei" placeholder="Bei ya Kimoja (TZS)" required min="1" style="width:55%; padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          </div>
          <button type="submit" style="background:#ea580c; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">Thibitisha Kutoa Mzigo</button>
        </form>
        <div id="hqk-out-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>

      <!-- 3. STOO ZILIZOBAKI MADUKA YOTE NA MAWAKALA -->
      <div id="hqk-tab-salio-nje" class="hqk-section" style="display:none;">
        <div id="hqk-nje-summary" style="background:#f0f9ff; border:1px solid #bae6fd; padding:10px; border-radius:8px; margin-bottom:10px; font-size:13px;"></div>
        <div id="hqk-nje-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>

      <!-- 4. KAMISHENI ZA MAWAKALA -->
      <div id="hqk-tab-kamisheni" class="hqk-section" style="display:none;">
        <div id="hqk-kam-summary" style="background:#ecfdf5; border:1px solid #a7f3d0; padding:10px; border-radius:8px; margin-bottom:10px; font-size:13px;"></div>
        <div id="hqk-kam-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>

      <!-- 5. MADENI YOTE (HQ, MADUKA NA MAWAKALA) -->
      <div id="hqk-tab-madeni" class="hqk-section" style="display:none;">
        <div id="hqk-deni-summary" style="background:#fef2f2; border:1px solid #fecaca; padding:10px; border-radius:8px; margin-bottom:10px; font-size:13px;"></div>
        <div id="hqk-deni-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  // Kubadilisha Vichupo
  document.querySelectorAll('.hqk-tab').forEach(tBtn => {
    tBtn.onclick = function() {
      document.querySelectorAll('.hqk-tab').forEach(b => {
        b.style.background = '#f3f4f6';
        b.style.color = '#374151';
      });
      this.style.background = '#111827';
      this.style.color = '#fff';
      document.querySelectorAll('.hqk-section').forEach(s => s.style.display = 'none');
      document.getElementById('hqk-tab-' + this.getAttribute('data-tab')).style.display = 'block';
      refreshHQDashboard();
    };
  });

  function getHQMain() { return JSON.parse(localStorage.getItem(HQ_MAIN_STOO_KEY) || '[]'); }
  function saveHQMain(d) { localStorage.setItem(HQ_MAIN_STOO_KEY, JSON.stringify(d)); refreshHQDashboard(); }

  function getOutStoo() { return JSON.parse(localStorage.getItem(OUT_STOO_KEY) || '[]'); }
  function saveOutStoo(d) { localStorage.setItem(OUT_STOO_KEY, JSON.stringify(d)); refreshHQDashboard(); }

  // Ingiza stoo mpya HQ
  document.getElementById('hqk-in-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getHQMain();
    list.unshift({
      bidhaa: document.getElementById('hqk-in-bidhaa').value.trim(),
      idadi: Number(document.getElementById('hqk-in-idadi').value),
      bei: Number(document.getElementById('hqk-in-bei').value),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveHQMain(list);
    e.target.reset();
  };

  // Toa mzigo kutoka HQ kwenda wakala au duka
  document.getElementById('hqk-out-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getOutStoo();
    list.unshift({
      aina: document.getElementById('hqk-out-aina').value,
      mlengwa: document.getElementById('hqk-out-mlengwa').value.trim(),
      bidhaa: document.getElementById('hqk-out-bidhaa').value.trim(),
      idadi: Number(document.getElementById('hqk-out-idadi').value),
      bei: Number(document.getElementById('hqk-out-bei').value),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveOutStoo(list);
    e.target.reset();
  };

  function refreshHQDashboard() {
    const hqIn = getHQMain();
    const hqOut = getOutStoo();
    const wakalaSales = JSON.parse(localStorage.getItem(WAKALA_KEY) || '[]');
    const kamMalipo = JSON.parse(localStorage.getItem(MALIPO_KAM_KEY) || '[]');
    const madeniHQ = JSON.parse(localStorage.getItem(MADENI_KEY) || '[]');
    const manualDeducts = JSON.parse(localStorage.getItem(PUNGUZA_KEY) || '[]');

    // 1. Hesabu Stoo Iliyopo HQ (Iliyoingia - Iliyotolewa)
    const hqProducts = {};
    hqIn.forEach(item => {
      const k = (item.bidhaa || '').trim().toLowerCase();
      if (!hqProducts[k]) hqProducts[k] = { name: item.bidhaa.trim(), inQty: 0, outQty: 0, price: Number(item.bei || 0) };
      hqProducts[k].inQty += Number(item.idadi || 0);
      if (item.bei) hqProducts[k].price = Number(item.bei);
    });
    hqOut.forEach(item => {
      const k = (item.bidhaa || '').trim().toLowerCase();
      if (!hqProducts[k]) hqProducts[k] = { name: item.bidhaa.trim(), inQty: 0, outQty: 0, price: Number(item.bei || 0) };
      hqProducts[k].outQty += Number(item.idadi || 0);
    });

    let totalHQRemPcs = 0, totalHQRemVal = 0;
    const mainListEl = document.getElementById('hqk-main-list');
    const pKeys = Object.keys(hqProducts);
    mainListEl.innerHTML = pKeys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna bidhaa zilizorekodiwa kwenye stoo kuu ya HQ bado.</p>';

    pKeys.forEach(k => {
      const p = hqProducts[k];
      const rem = Math.max(0, p.inQty - p.outQty);
      const val = rem * p.price;
      totalHQRemPcs += rem;
      totalHQRemVal += val;

      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #cbd5e1; border-radius:8px; padding:9px; font-size:12px; background:#f8fafc;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:13px;">
          <span>📦 ${p.name}</span>
          <span style="color:${rem > 0 ? '#15803d' : '#dc2626'};">Imebaki HQ: ${rem} pcs</span>
        </div>
        <div style="color:#475569; margin-top:3px;">
          Iliingia: <b>${p.inQty}</b> | Ilitolewa Nje: <b>-${p.outQty}</b> | Thamani Iliyobaki: <b>${val.toLocaleString()} TZS</b>
        </div>
      `;
      mainListEl.appendChild(card);
    });

    document.getElementById('hqk-main-summary').innerHTML = `
      <div><b>📦 Salio la Vipande Stoo Kuu (HQ):</b> ${totalHQRemPcs.toLocaleString()} pcs</div>
      <div style="margin-top:3px;"><b>💰 Thamani ya Stoo Iliyobaki HQ:</b> ${totalHQRemVal.toLocaleString()} TZS</div>
    `;

    // 2. Orodha ya Mizigo Iliyotolewa Nje
    const outListEl = document.getElementById('hqk-out-list');
    outListEl.innerHTML = hqOut.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna mzigo uliotolewa kutoka HQ bado.</p>';
    hqOut.forEach((item, idx) => {
      const val = Number(item.idadi) * Number(item.bei);
      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid #fed7aa; border-radius:8px; padding:9px; font-size:12px; background:#fffaf5;';
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold;">
          <span>${item.aina === 'Wakala' ? '👤' : '🏬'} ${item.mlengwa} — ${item.bidhaa}</span>
          <button data-idx="${idx}" class="del-hqk-out" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">Futa</button>
        </div>
        <div style="margin-top:3px; color:#374151;">Imetolewa: <b>${item.idadi} pcs</b> • Thamani: <b>${val.toLocaleString()} TZS</b> (${item.tarehe})</div>
      `;
      outListEl.appendChild(row);
    });
    document.querySelectorAll('.del-hqk-out').forEach(b => {
      b.onclick = function() {
        const d = getOutStoo();
        d.splice(Number(this.getAttribute('data-idx')), 1);
        saveOutStoo(d);
      };
    });

    // 3. Stoo Zilizobaki Maduka Yote & Mawakala
    const locations = {};
    hqOut.forEach(item => {
      const lk = (item.mlengwa || '').trim().toLowerCase();
      if (!locations[lk]) locations[lk] = { name: item.mlengwa.trim(), aina: item.aina, inPcs: 0, outPcs: 0, valIn: 0 };
      locations[lk].inPcs += Number(item.idadi || 0);
      locations[lk].valIn += Number(item.idadi || 0) * Number(item.bei || 0);
    });
    wakalaSales.forEach(s => {
      const lk = (s.jina || '').trim().toLowerCase();
      if (locations[lk]) locations[lk].outPcs += Number(s.idadi || 1);
    });
    manualDeducts.forEach(d => {
      const lk = (d.mlengwa || '').trim().toLowerCase();
      if (locations[lk]) locations[lk].outPcs += Number(d.idadi || 0);
    });

    const njeListEl = document.getElementById('hqk-nje-list');
    const lKeys = Object.keys(locations);
    let totNjeGiven = 0, totNjeRem = 0;
    njeListEl.innerHTML = lKeys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna duka au wakala aliyepokea stoo bado.</p>';

    lKeys.forEach(lk => {
      const loc = locations[lk];
      const rem = Math.max(0, loc.inPcs - loc.outPcs);
      totNjeGiven += loc.inPcs;
      totNjeRem += rem;

      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #bae6fd; border-radius:8px; padding:9px; font-size:12px; background:#f0f9ff;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:13px;">
          <span>${loc.aina === 'Wakala' ? '👤' : '🏬'} ${loc.name}</span>
          <span style="color:#0369a1;">Salio: ${rem} / ${loc.inPcs} pcs</span>
        </div>
        <div style="margin-top:3px; color:#334155;">Ilipelekwa: <b>${loc.inPcs} pcs</b> (${loc.valIn.toLocaleString()} TZS) | Imetoka/Mauzo: <b>-${loc.outPcs} pcs</b></div>
      `;
      njeListEl.appendChild(card);
    });
    document.getElementById('hqk-nje-summary').innerHTML = `
      <b>📊 Jumla Stoo Zilizobaki Nje (Maduka & Wakala):</b> ${totNjeRem.toLocaleString()} pcs kati ya ${totNjeGiven.toLocaleString()} pcs zilizotolewa.
    `;

    // 4. Muhtasari wa Kamisheni
    let totKam = 0, totPaid = 0;
    wakalaSales.forEach(w => totKam += Number(w.kamisheni || 0));
    kamMalipo.forEach(p => totPaid += Number(p.kiasi || 0));
    document.getElementById('hqk-kam-summary').innerHTML = `
      <div><b>💵 Kamisheni Zote:</b> ${totKam.toLocaleString()} TZS | <b>Zilizolipwa:</b> ${totPaid.toLocaleString()} TZS</div>
      <div style="margin-top:3px;"><b>⏳ Salio Linalodaiwa na Mawakala:</b> <span style="color:#b45309; font-weight:bold;">${(totKam - totPaid).toLocaleString()} TZS</span></div>
    `;
    document.getElementById('hqk-kam-list').innerHTML = `<p style="font-size:12px; color:#374151;">Jumla ya miamala ${wakalaSales.length} ya mawakala na malipo ${kamMalipo.length} ya kamisheni yamejumuishwa.</p>`;

    // 5. Muhtasari wa Madeni Yote
    let deniHQ = 0, deniWak = 0;
    const deniListEl = document.getElementById('hqk-deni-list');
    deniListEl.innerHTML = '';

    wakalaSales.forEach(w => {
      if (w.hali && w.hali.includes('Anadaiwa')) {
        deniWak += Number(w.kiasi || 0);
        const r = document.createElement('div');
        r.style.cssText = 'border:1px solid #fde68a; border-radius:6px; padding:8px; font-size:12px; background:#fffbeb;';
        r.innerHTML = `⏳ <b>Wakala ${w.jina}:</b> ${Number(w.kiasi).toLocaleString()} TZS (${w.bidhaa})`;
        deniListEl.appendChild(r);
      }
    });
    madeniHQ.forEach(d => {
      if (!d.limelipwa) {
        deniHQ += Number(d.kiasi || 0);
        const r = document.createElement('div');
        r.style.cssText = 'border:1px solid #fecaca; border-radius:6px; padding:8px; font-size:12px; background:#fef2f2;';
        r.innerHTML = `🚨 <b>${d.mdaiwa}:</b> ${Number(d.kiasi).toLocaleString()} TZS (${d.maelezo})`;
        deniListEl.appendChild(r);
      }
    });
    document.getElementById('hqk-deni-summary').innerHTML = `
      <div><b>🚨 Madeni ya Wateja/Maduka:</b> ${deniHQ.toLocaleString()} TZS | <b>⏳ Kwa Mawakala:</b> ${deniWak.toLocaleString()} TZS</div>
      <div style="margin-top:3px;"><b>💰 Jumla Kuu ya Madeni:</b> <span style="color:#b91c1c; font-weight:bold;">${(deniHQ + deniWak).toLocaleString()} TZS</span></div>
    `;
  }

  btn.onclick = () => { modal.style.display = 'flex'; refreshHQDashboard(); };
  document.getElementById('close-hqkuu-modal').onclick = () => { modal.style.display = 'none'; };
})();
