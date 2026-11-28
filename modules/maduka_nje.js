// Mfumo wa Nje: Usimamizi wa Maduka ya Nje / Matawi (Tonphone POS Module)
(function() {
  const STOO_KEY = 'tonphone_hq_stoo_v1';
  const MAUZO_DUKA_KEY = 'tonphone_maduka_nje_mauzo_v1';

  // Kitufe cha kuelea juu ya vile vitano vya mwanzo (bottom: 295px)
  const btn = document.createElement('button');
  btn.innerHTML = '🏬 Maduka ya Nje';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '295px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Maduka ya Nje
  const modal = document.createElement('div');
  Object.assign(modal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.65)',
    zIndex: '10000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '14px',
    boxSizing: 'border-box'
  });

  modal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:480px; border-radius:12px; padding:16px; max-height:88vh; overflow-y:auto; font-family:sans-serif; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:17px;">🏬 Usimamizi wa Maduka ya Nje</h3>
        <button id="close-dn-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Vichupo (Tabs) vya Maduka ya Nje -->
      <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:8px; margin-bottom:12px; border-bottom:1px solid #e5e7eb;">
        <button class="dn-tab" data-tab="stoo-duka" style="background:#0284c7; color:#fff; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">📦 Weka Stoo Duka</button>
        <button class="dn-tab" data-tab="mauzo-duka" style="background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">💰 Mauzo & Makabidhiano</button>
        <button class="dn-tab" data-tab="ripoti-duka" style="background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px 10px; font-size:12px; font-weight:bold; white-space:nowrap; cursor:pointer;">📊 Muhtasari Maduka</button>
      </div>

      <!-- KICHUPO 1: ONGEZA STOO KWENYE DUKA LA NJE -->
      <div id="dn-tab-stoo-duka" class="dn-section">
        <form id="dn-stoo-form" style="display:flex; flex-direction:column; gap:10px; background:#f0f9ff; padding:12px; border-radius:8px; border:1px solid #bae6fd;">
          <input type="text" id="dn-stoo-jina" placeholder="Jina la Duka la Nje (mfano: Duka Kariakoo / Tawi Mwanza)" required style="padding:10px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="text" id="dn-stoo-bidhaa" placeholder="Bidhaa Inayopelekwa (mfano: Chaja, Simu, Vioo)" required style="padding:10px; border:1px solid #d1d5db; border-radius:6px;">
          <div style="display:flex; gap:8px;">
            <input type="number" id="dn-stoo-idadi" placeholder="Idadi (Pcs)" required min="1" style="width:45%; padding:10px; border:1px solid #d1d5db; border-radius:6px;">
            <input type="number" id="dn-stoo-bei" placeholder="Bei ya Kimoja (TZS)" required min="1" style="width:55%; padding:10px; border:1px solid #d1d5db; border-radius:6px;">
          </div>
          <button type="submit" style="background:#0284c7; color:#fff; border:none; border-radius:6px; padding:11px; font-weight:bold; cursor:pointer;">+ Peleka Stoo Duka la Nje</button>
        </form>
        <div id="dn-stoo-list" style="display:flex; flex-direction:column; gap:8px; margin-top:14px;"></div>
      </div>

      <!-- KICHUPO 2: MAUZO YA DUKA LA NJE NA FEDHA ZILIZOKABIDHIWA -->
      <div id="dn-tab-mauzo-duka" class="dn-section" style="display:none;">
        <form id="dn-mauzo-form" style="display:flex; flex-direction:column; gap:9px; background:#f0fdf4; padding:12px; border-radius:8px; border:1px solid #bbf7d0; margin-bottom:14px;">
          <input type="text" id="dn-mauzo-jina" placeholder="Jina la Duka la Nje" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="text" id="dn-mauzo-maelezo" placeholder="Maelezo ya Mauzo / Bidhaa Zilizouzwa" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="number" id="dn-mauzo-kiasi" placeholder="Kiasi cha Mauzo (TZS)" required min="1" style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <select id="dn-mauzo-hali" style="padding:9px; border:1px solid #d1d5db; border-radius:6px; font-weight:bold;">
            <option value="Imekabidhiwa HQ">✅ Fedha Imekabidhiwa HQ</option>
            <option value="Bado Ipo Dukani">⏳ Fedha Bado Ipo Dukani</option>
          </select>
          <button type="submit" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">+ Rekodi Mauzo ya Duka</button>
        </form>
        <div id="dn-mauzo-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>

      <!-- KICHUPO 3: MUHTASARI WA KILA DUKA LA NJE -->
      <div id="dn-tab-ripoti-duka" class="dn-section" style="display:none;">
        <div id="dn-global-summary" style="background:#f3f4f6; padding:10px; border-radius:8px; margin-bottom:12px; font-size:13px;"></div>
        <div id="dn-branch-cards" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  // Kubadilisha Vichupo (Tabs)
  document.querySelectorAll('.dn-tab').forEach(tabBtn => {
    tabBtn.onclick = function() {
      document.querySelectorAll('.dn-tab').forEach(b => {
        b.style.background = '#f3f4f6';
        b.style.color = '#374151';
      });
      this.style.background = '#0284c7';
      this.style.color = '#fff';

      document.querySelectorAll('.dn-section').forEach(sec => sec.style.display = 'none');
      const target = this.getAttribute('data-tab');
      document.getElementById('dn-tab-' + target).style.display = 'block';
      refreshMadukaNje();
    };
  });

  function getAllStoo() { return JSON.parse(localStorage.getItem(STOO_KEY) || '[]'); }
  function saveAllStoo(data) { localStorage.setItem(STOO_KEY, JSON.stringify(data)); refreshMadukaNje(); }

  function getMauzoDuka() { return JSON.parse(localStorage.getItem(MAUZO_DUKA_KEY) || '[]'); }
  function saveMauzoDuka(data) { localStorage.setItem(MAUZO_DUKA_KEY, JSON.stringify(data)); refreshMadukaNje(); }

  // 1. Ongeza Stoo Duka la Nje
  document.getElementById('dn-stoo-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getAllStoo();
    list.unshift({
      aina: 'Duka la Nje',
      mlengwa: document.getElementById('dn-stoo-jina').value.trim(),
      bidhaa: document.getElementById('dn-stoo-bidhaa').value.trim(),
      idadi: Number(document.getElementById('dn-stoo-idadi').value),
      bei: Number(document.getElementById('dn-stoo-bei').value),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveAllStoo(list);
    e.target.reset();
  };

  // 2. Rekodi Mauzo ya Duka la Nje
  document.getElementById('dn-mauzo-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getMauzoDuka();
    list.unshift({
      duka: document.getElementById('dn-mauzo-jina').value.trim(),
      maelezo: document.getElementById('dn-mauzo-maelezo').value.trim(),
      kiasi: Number(document.getElementById('dn-mauzo-kiasi').value),
      hali: document.getElementById('dn-mauzo-hali').value,
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveMauzoDuka(list);
    e.target.reset();
  };

  function refreshMadukaNje() {
    const allStoo = getAllStoo();
    const dukaStoo = allStoo.map((item, origIdx) => ({ ...item, origIdx }))
                            .filter(item => item.aina === 'Duka la Nje');
    const mauzoList = getMauzoDuka();

    const branches = {};
    let totalStooVal = 0;
    let totalMauzoVal = 0;
    let totalBadoDukani = 0;

    // Orodha ya Stoo za Maduka ya Nje
    const stooListEl = document.getElementById('dn-stoo-list');
    stooListEl.innerHTML = dukaStoo.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna stoo iliyopelekwa maduka ya nje bado.</p>';

    dukaStoo.forEach(item => {
      const val = Number(item.idadi) * Number(item.bei);
      totalStooVal += val;
      const key = (item.mlengwa || 'Duka').trim().toLowerCase();
      if (!branches[key]) branches[key] = { name: item.mlengwa.trim(), stooVal: 0, stooPcs: 0, mauzo: 0, bado: 0 };
      branches[key].stooVal += val;
      branches[key].stooPcs += Number(item.idadi);

      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:9px; font-size:12px; background:#fafafa;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold;">
          <span>🏬 ${item.mlengwa} — ${item.bidhaa}</span>
          <button data-orig-idx="${item.origIdx}" class="del-dn-stoo" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">Futa</button>
        </div>
        <div style="margin-top:3px; color:#374151;">Idadi: <b>${item.idadi} pcs</b> • Thamani: <b>${val.toLocaleString()} TZS</b> (${item.tarehe})</div>
      `;
      stooListEl.appendChild(card);
    });

    // Orodha ya Mauzo ya Maduka ya Nje
    const mauzoListEl = document.getElementById('dn-mauzo-list');
    mauzoListEl.innerHTML = mauzoList.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna mauzo ya maduka ya nje yaliyorekodiwa bado.</p>';

    mauzoList.forEach((m, idx) => {
      const amt = Number(m.kiasi || 0);
      totalMauzoVal += amt;
      const isPending = m.hali === 'Bado Ipo Dukani';
      if (isPending) totalBadoDukani += amt;

      const key = (m.duka || 'Duka').trim().toLowerCase();
      if (!branches[key]) branches[key] = { name: m.duka.trim(), stooVal: 0, stooPcs: 0, mauzo: 0, bado: 0 };
      branches[key].mauzo += amt;
      if (isPending) branches[key].bado += amt;

      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:9px; font-size:12px; background:#fafafa;';
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold;">
          <span>🏬 ${m.duka} — ${amt.toLocaleString()} TZS</span>
          <div>
            ${isPending ? `<button data-idx="${idx}" class="kabidhi-dn-btn" style="background:#16a34a; color:#fff; border:none; border-radius:4px; padding:2px 6px; font-size:10px; cursor:pointer; margin-right:5px;">Kabidhi HQ</button>` : ''}
            <button data-idx="${idx}" class="del-dn-mauzo" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">Futa</button>
          </div>
        </div>
        <div style="margin-top:3px; color:#374151;">${m.maelezo} • ${m.tarehe}</div>
        <div style="margin-top:2px; font-weight:bold; color:${isPending ? '#d97706' : '#16a34a'};">${m.hali}</div>
      `;
      mauzoListEl.appendChild(row);
    });

    // Muhtasari wa Kichupo cha 3
    document.getElementById('dn-global-summary').innerHTML = `
      <div><b>📦 Thamani Stoo Maduka ya Nje:</b> ${totalStooVal.toLocaleString()} TZS</div>
      <div><b>💰 Jumla ya Mauzo Maduka ya Nje:</b> ${totalMauzoVal.toLocaleString()} TZS</div>
      <div style="border-top:1px solid #d1d5db; margin-top:4px; padding-top:4px;">
        <b>⏳ Fedha Ambazo Bado Zipo Madukani:</b> <span style="color:#b45309;">${totalBadoDukani.toLocaleString()} TZS</span>
      </div>
    `;

    const branchCardsEl = document.getElementById('dn-branch-cards');
    const bKeys = Object.keys(branches);
    branchCardsEl.innerHTML = bKeys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna taarifa za matawi bado.</p>';

    bKeys.forEach(k => {
      const b = branches[k];
      const bCard = document.createElement('div');
      bCard.style.cssText = 'border:1px solid #bae6fd; border-radius:8px; padding:10px; font-size:13px; background:#f0f9ff;';
      bCard.innerHTML = `
        <div style="font-weight:bold; font-size:14px; color:#0369a1;">🏬 ${b.name}</div>
        <div style="margin-top:4px;">Stoo Iliyopelekwa: <b>${b.stooPcs} pcs</b> (${b.stooVal.toLocaleString()} TZS)</div>
        <div>Jumla Mauzo: <b>${b.mauzo.toLocaleString()} TZS</b> | Bado Dukani: <b style="color:#b45309;">${b.bado.toLocaleString()} TZS</b></div>
      `;
      branchCardsEl.appendChild(bCard);
    });

    // Matukio ya kufuta na kukabidhi
    document.querySelectorAll('.del-dn-stoo').forEach(btnDel => {
      btnDel.onclick = function() {
        const idx = Number(this.getAttribute('data-orig-idx'));
        const updated = getAllStoo();
        updated.splice(idx, 1);
        saveAllStoo(updated);
      };
    });

    document.querySelectorAll('.del-dn-mauzo').forEach(btnDel => {
      btnDel.onclick = function() {
        const idx = Number(this.getAttribute('data-idx'));
        const updated = getMauzoDuka();
        updated.splice(idx, 1);
        saveMauzoDuka(updated);
      };
    });

    document.querySelectorAll('.kabidhi-dn-btn').forEach(btnKab => {
      btnKab.onclick = function() {
        const idx = Number(this.getAttribute('data-idx'));
        const updated = getMauzoDuka();
        updated[idx].hali = 'Imekabidhiwa HQ';
        saveMauzoDuka(updated);
      };
    });
  }

  btn.onclick = () => { modal.style.display = 'flex'; refreshMadukaNje(); };
  document.getElementById('close-dn-modal').onclick = () => { modal.style.display = 'none'; };
})();
