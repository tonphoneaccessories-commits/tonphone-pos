// Mfumo wa Nje: Kuona Stoo ya Wakala Inavyopungua Otomatiki (Tonphone POS Module)
(function() {
  const STOO_KEY = 'tonphone_hq_stoo_v1';
  const WAKALA_KEY = 'tonphone_wakala_mauzo_v1';
  const PUNGUZA_STOO_KEY = 'tonphone_hq_stoo_imetoka_v1';

  // Kitufe cha kuelea juu ya vile nane vya awali (bottom: 460px)
  const btn = document.createElement('button');
  btn.innerHTML = '📉 Stoo Wakala (Live)';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '460px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#b91c1c',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Kuona Stoo Inavyopungua Otomatiki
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
        <h3 style="margin:0; font-size:17px;">📉 Stoo ya Wakala (Inayopungua Otomatiki)</h3>
        <button id="close-swl-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Muhtasari Mkuu wa Mzigo wa Mawakala -->
      <div id="swl-summary" style="background:#fef2f2; border:1px solid #fecaca; padding:10px; border-radius:8px; margin-bottom:12px; font-size:13px;"></div>

      <!-- Kichujio cha Jina la Wakala -->
      <input type="text" id="swl-search-agent" placeholder="🔍 Tafuta jina la wakala..." style="width:100%; box-sizing:border-box; padding:9px; border:1px solid #d1d5db; border-radius:6px; margin-bottom:12px; font-size:13px;">

      <!-- Orodha ya Kila Wakala na Bidhaa Zake Zilizobaki -->
      <div id="swl-agents-list" style="display:flex; flex-direction:column; gap:10px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  // Tafsiri maandishi ya bidhaa ili kutambua idadi kama imeandikwa mfano "Chaja (3)" au "3 pcs Chaja"
  function parseBidhaaQty(rawStr) {
    const str = (rawStr || '').trim();
    const parenMatch = str.match(/\((\d+)\)/);
    if (parenMatch) {
      return {
        cleanName: str.replace(/\(\d+\)/, '').trim(),
        qty: Number(parenMatch[1])
      };
    }
    const leadMatch = str.match(/^(\d+)\s*(?:pcs|pc|x)?\s+(.+)/i);
    if (leadMatch) {
      return {
        cleanName: leadMatch[2].trim(),
        qty: Number(leadMatch[1])
      };
    }
    return { cleanName: str, qty: 1 };
  }

  function renderWakalaLiveStock(filterText = '') {
    const allStoo = JSON.parse(localStorage.getItem(STOO_KEY) || '[]');
    const wakalaSales = JSON.parse(localStorage.getItem(WAKALA_KEY) || '[]');
    const manualDeducts = JSON.parse(localStorage.getItem(PUNGUZA_STOO_KEY) || '[]');

    const agents = {};
    let totalGivenPcs = 0;
    let totalSoldPcs = 0;
    let totalRemValue = 0;

    // 1. Jumlisha stoo zote alizopewa kila wakala
    allStoo.forEach(item => {
      if (item.aina !== 'Wakala') return;
      const agentName = (item.mlengwa || 'Wakala').trim();
      const aKey = agentName.toLowerCase();
      const prodName = (item.bidhaa || 'Bidhaa').trim();
      const pKey = prodName.toLowerCase();
      const qty = Number(item.idadi || 0);
      const price = Number(item.bei || 0);

      if (!agents[aKey]) {
        agents[aKey] = { displayName: agentName, products: {}, unmatchedSold: 0 };
      }
      if (!agents[aKey].products[pKey]) {
        agents[aKey].products[pKey] = { name: prodName, given: 0, sold: 0, price: price };
      }
      agents[aKey].products[pKey].given += qty;
      if (price > 0) agents[aKey].products[pKey].price = price;
      totalGivenPcs += qty;
    });

    // 2. Punguza otomatiki kutoka kwenye rekodi za mauzo ya wakala
    wakalaSales.forEach(sale => {
      const agentName = (sale.jina || '').trim();
      const aKey = agentName.toLowerCase();
      if (!agents[aKey]) return;

      const parsed = parseBidhaaQty(sale.bidhaa);
      const soldPcs = Number(sale.idadi || parsed.qty || 1);
      const pKey = parsed.cleanName.toLowerCase();

      totalSoldPcs += soldPcs;

      if (agents[aKey].products[pKey]) {
        agents[aKey].products[pKey].sold += soldPcs;
      } else {
        // Kama jina la bidhaa liliandikwa tofauti kidogo, tafuta linalofanana
        const matchedKey = Object.keys(agents[aKey].products).find(
          k => k.includes(pKey) || pKey.includes(k)
        );
        if (matchedKey) {
          agents[aKey].products[matchedKey].sold += soldPcs;
        } else {
          agents[aKey].unmatchedSold += soldPcs;
        }
      }
    });

    // 3. Punguza pia kama kuna rekodi za kutoa stoo moja kwa moja
    manualDeducts.forEach(d => {
      const aKey = (d.mlengwa || '').trim().toLowerCase();
      const pKey = (d.bidhaa || '').trim().toLowerCase();
      const qty = Number(d.idadi || 0);
      if (agents[aKey] && agents[aKey].products[pKey]) {
        agents[aKey].products[pKey].sold += qty;
        totalSoldPcs += qty;
      }
    });

    const listEl = document.getElementById('swl-agents-list');
    const query = filterText.trim().toLowerCase();
    const aKeys = Object.keys(agents).filter(k => !query || k.includes(query));

    listEl.innerHTML = aKeys.length
      ? ''
      : '<p style="font-size:13px; color:#6b7280;">Hakuna wakala aliyepatikana kwenye orodha ya stoo.</p>';

    aKeys.forEach(ak => {
      const ag = agents[ak];
      let agentGiven = 0;
      let agentSold = 0;
      let agentRem = 0;
      let agentRemVal = 0;
      let itemsHTML = '';

      Object.keys(ag.products).forEach(pk => {
        const p = ag.products[pk];
        const rem = Math.max(0, p.given - p.sold);
        const val = rem * p.price;
        const pctLeft = p.given > 0 ? Math.round((rem / p.given) * 100) : 0;

        agentGiven += p.given;
        agentSold += p.sold;
        agentRem += rem;
        agentRemVal += val;

        let barColor = '#16a34a';
        let statusText = `Imebaki: ${rem} pcs`;
        if (rem === 0) {
          barColor = '#dc2626';
          statusText = 'IMEISHA (0 pcs)';
        } else if (pctLeft <= 25) {
          barColor = '#d97706';
          statusText = `Inakaribia Kuisha: ${rem} pcs ⚠️`;
        }

        itemsHTML += `
          <div style="padding:7px 0; border-top:1px dashed #e5e7eb; font-size:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <b>${p.name}</b>
              <span style="color:${barColor}; font-weight:bold;">${statusText}</span>
            </div>
            <div style="display:flex; justify-content:space-between; color:#4b5563; font-size:11px; margin-top:2px;">
              <span>Alipewa: <b>${p.given}</b> | Ameuza: <b>-${p.sold}</b></span>
              <span>Thamani Iliyobaki: <b>${val.toLocaleString()} TZS</b></span>
            </div>
            <div style="width:100%; height:5px; background:#e5e7eb; border-radius:4px; margin-top:4px; overflow:hidden;">
              <div style="width:${pctLeft}%; height:100%; background:${barColor};"></div>
            </div>
          </div>
        `;
      });

      totalRemValue += agentRemVal;

      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #fecaca; border-radius:8px; padding:11px; background:#fffafa;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span style="font-weight:bold; font-size:14px; color:#991b1b;">👤 ${ag.displayName}</span>
          <span style="background:#fee2e2; color:#991b1b; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:bold;">
            Salio: ${agentRem} / ${agentGiven} pcs
          </span>
        </div>
        <div style="font-size:12px; color:#374151; background:#fef2f2; padding:6px 8px; border-radius:6px; margin-bottom:6px;">
          📉 Zilizopungua (Mauzo): <b>-${agentSold} pcs</b> | 💰 Thamani Iliyobaki: <b>${agentRemVal.toLocaleString()} TZS</b>
          ${ag.unmatchedSold > 0 ? `<div style="color:#b45309; font-size:11px; margin-top:2px;">* Mauzo mengine ${ag.unmatchedSold} hayajalingana jina la bidhaa.</div>` : ''}
        </div>
        <div>${itemsHTML}</div>
      `;
      listEl.appendChild(card);
    });

    const totalRemPcs = Math.max(0, totalGivenPcs - totalSoldPcs);
    document.getElementById('swl-summary').innerHTML = `
      <div><b>📦 Jumla Iliyotolewa:</b> ${totalGivenPcs.toLocaleString()} pcs | <b>📉 Iliyouzwa:</b> -${totalSoldPcs.toLocaleString()} pcs</div>
      <div style="margin-top:4px;"><b>✅ Salio Lililobaki kwa Mawakala:</b> <span style="color:#b91c1c; font-weight:bold;">${totalRemPcs.toLocaleString()} pcs (${totalRemValue.toLocaleString()} TZS)</span></div>
    `;
  }

  document.getElementById('swl-search-agent').oninput = (e) => {
    renderWakalaLiveStock(e.target.value);
  };

  btn.onclick = () => { modal.style.display = 'flex'; renderWakalaLiveStock(); };
  document.getElementById('close-swl-modal').onclick = () => { modal.style.display = 'none'; };
})();
