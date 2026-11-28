// Mfumo wa Nje: HQ Kusoma Maduka Yote & Stoo Zilizobaki (Tonphone POS Module)
(function() {
  const STOO_KEY = 'tonphone_hq_stoo_v1';
  const MAUZO_DUKA_KEY = 'tonphone_maduka_nje_mauzo_v1';
  const WAKALA_KEY = 'tonphone_wakala_mauzo_v1';
  const PUNGUZA_STOO_KEY = 'tonphone_hq_stoo_imetoka_v1';

  // Kitufe cha kuelea juu ya vile saba vya awali (bottom: 405px)
  const btn = document.createElement('button');
  btn.innerHTML = '📊 HQ: Stoo Zilizobaki';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '405px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#1e293b',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la HQ Kusoma Maduka Yote na Stoo Zilizobaki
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
        <h3 style="margin:0; font-size:17px;">📊 HQ: Maduka Yote & Stoo Zilizobaki</h3>
        <button id="close-hqsz-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Muhtasari Mkuu wa Stoo Zote -->
      <div id="hqsz-global-summary" style="background:#f1f5f9; border:1px solid #cbd5e1; padding:10px; border-radius:8px; margin-bottom:12px; font-size:13px;"></div>

      <!-- Kichupo cha Kutoa / Kusasisha Vipande Vilivyouzwa Dukani -->
      <details style="margin-bottom:14px; background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:10px;">
        <summary style="font-weight:bold; font-size:13px; color:#b45309; cursor:pointer;">➖ Rekodi Vipande Vilivyouzwa / Kurudishwa (Pcs)</summary>
        <form id="hqsz-deduct-form" style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
          <input type="text" id="hqsz-duka" placeholder="Jina la Duka au Wakala (kama lilivyoandikwa)" required style="padding:8px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="text" id="hqsz-bidhaa" placeholder="Jina la Bidhaa" required style="padding:8px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="number" id="hqsz-pcs" placeholder="Idadi Iliyotoka (Pcs)" required min="1" style="padding:8px; border:1px solid #d1d5db; border-radius:6px;">
          <button type="submit" style="background:#d97706; color:#fff; border:none; border-radius:6px; padding:9px; font-weight:bold; cursor:pointer;">Punguza Kwenye Stoo</button>
        </form>
      </details>

      <!-- Orodha ya Kila Duka / Wakala na Stoo Yake Iliyobaki -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">🏬 Hali ya Stoo Kwenye Kila Duka</h4>
      <div id="hqsz-shops-list" style="display:flex; flex-direction:column; gap:10px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  function getDeducted() {
    return JSON.parse(localStorage.getItem(PUNGUZA_STOO_KEY) || '[]');
  }

  function saveDeducted(data) {
    localStorage.setItem(PUNGUZA_STOO_KEY, JSON.stringify(data));
    renderHQRemainingStock();
  }

  document.getElementById('hqsz-deduct-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getDeducted();
    list.unshift({
      mlengwa: document.getElementById('hqsz-duka').value.trim(),
      bidhaa: document.getElementById('hqsz-bidhaa').value.trim(),
      idadi: Number(document.getElementById('hqsz-pcs').value),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveDeducted(list);
    e.target.reset();
  };

  function renderHQRemainingStock() {
    const allStoo = JSON.parse(localStorage.getItem(STOO_KEY) || '[]');
    const deductedList = getDeducted();
    const mauzoDuka = JSON.parse(localStorage.getItem(MAUZO_DUKA_KEY) || '[]');
    const mauzoWakala = JSON.parse(localStorage.getItem(WAKALA_KEY) || '[]');

    const locations = {};
    let totalInPcs = 0;
    let totalOutPcs = 0;
    let totalRemValue = 0;

    // 1. Jumlisha mizigo yote iliyoingizwa kwenye kila duka / wakala
    allStoo.forEach(item => {
      const locName = (item.mlengwa || 'Asiyejulikana').trim();
      const locKey = locName.toLowerCase();
      const prodName = (item.bidhaa || 'Bidhaa').trim();
      const prodKey = prodName.toLowerCase();
      const qty = Number(item.idadi || 0);
      const price = Number(item.bei || 0);

      if (!locations[locKey]) {
        locations[locKey] = {
          displayName: locName,
          aina: item.aina || 'Duka la Nje',
          products: {},
          salesReportedTZS: 0
        };
      }
      if (!locations[locKey].products[prodKey]) {
        locations[locKey].products[prodKey] = {
          name: prodName,
          inQty: 0,
          outQty: 0,
          unitPrice: price
        };
      }
      locations[locKey].products[prodKey].inQty += qty;
      if (price > 0) locations[locKey].products[prodKey].unitPrice = price;
      totalInPcs += qty;
    });

    // 2. Toa vipande vilivyorekodiwa kama vimeuzwa / vimetoka
    deductedList.forEach(d => {
      const locKey = (d.mlengwa || '').trim().toLowerCase();
      const prodKey = (d.bidhaa || '').trim().toLowerCase();
      const qty = Number(d.idadi || 0);

      if (locations[locKey] && locations[locKey].products[prodKey]) {
        locations[locKey].products[prodKey].outQty += qty;
        totalOutPcs += qty;
      }
    });

    // 3. Unganisha taarifa za thamani ya mauzo yaliyoripotiwa na maduka/mawakala
    mauzoDuka.forEach(m => {
      const locKey = (m.duka || '').trim().toLowerCase();
      if (locations[locKey]) {
        locations[locKey].salesReportedTZS += Number(m.kiasi || 0);
      }
    });
    mauzoWakala.forEach(w => {
      const locKey = (w.jina || '').trim().toLowerCase();
      if (locations[locKey]) {
        locations[locKey].salesReportedTZS += Number(w.kiasi || 0);
      }
    });

    const listEl = document.getElementById('hqsz-shops-list');
    const locKeys = Object.keys(locations);
    listEl.innerHTML = locKeys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna duka au wakala aliyewekewa stoo bado.</p>';

    locKeys.forEach(lk => {
      const loc = locations[lk];
      let shopRemPcs = 0;
      let shopRemVal = 0;
      let prodRowsHTML = '';

      Object.keys(loc.products).forEach(pk => {
        const p = loc.products[pk];
        const rem = Math.max(0, p.inQty - p.outQty);
        const val = rem * p.unitPrice;
        shopRemPcs += rem;
        shopRemVal += val;

        const statusBadge = rem === 0
          ? '<span style="color:#dc2626; font-weight:bold;">Imeisha (0)</span>'
          : (rem <= 3
              ? `<span style="color:#d97706; font-weight:bold;">Imebaki: ${rem} pcs ⚠️</span>`
              : `<span style="color:#15803d; font-weight:bold;">Imebaki: ${rem} pcs</span>`);

        prodRowsHTML += `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-top:1px dashed #e5e7eb; font-size:12px;">
            <div>
              <b>${p.name}</b> <span style="color:#6b7280;">(Iliingia: ${p.inQty} | Ilitoka: ${p.outQty})</span>
            </div>
            <div style="text-align:right;">
              ${statusBadge}<br>
              <span style="color:#4b5563; font-size:11px;">${val.toLocaleString()} TZS</span>
            </div>
          </div>
        `;
      });

      totalRemValue += shopRemVal;

      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #cbd5e1; border-radius:8px; padding:11px; background:#f8fafc;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <div>
            <span style="background:${loc.aina === 'Wakala' ? '#059669' : '#0284c7'}; color:#fff; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">${loc.aina.toUpperCase()}</span>
            <strong style="font-size:14px; margin-left:5px;">${loc.displayName}</strong>
          </div>
          <div style="text-align:right; font-size:12px;">
            <b>Salio: ${shopRemPcs} pcs</b>
          </div>
        </div>
        <div style="font-size:12px; color:#334155; margin-bottom:6px; background:#e2e8f0; padding:6px 8px; border-radius:6px;">
          💰 Thamani Stoo Iliyobaki: <b>${shopRemVal.toLocaleString()} TZS</b><br>
          📈 Mauzo Yaliyoripotiwa: <b>${loc.salesReportedTZS.toLocaleString()} TZS</b>
        </div>
        <div>${prodRowsHTML}</div>
      `;
      listEl.appendChild(card);
    });

    const totalRemPcs = Math.max(0, totalInPcs - totalOutPcs);
    document.getElementById('hqsz-global-summary').innerHTML = `
      <div><b>📦 Jumla Iliyopelekwa:</b> ${totalInPcs.toLocaleString()} pcs | <b>Iliyotoka:</b> ${totalOutPcs.toLocaleString()} pcs</div>
      <div style="margin-top:4px;"><b>✅ Jumla ya Stoo Iliyobaki (Maduka Yote):</b> <span style="color:#0f766e; font-weight:bold;">${totalRemPcs.toLocaleString()} pcs (${totalRemValue.toLocaleString()} TZS)</span></div>
    `;
  }

  btn.onclick = () => { modal.style.display = 'flex'; renderHQRemainingStock(); };
  document.getElementById('close-hqsz-modal').onclick = () => { modal.style.display = 'none'; };
})();
