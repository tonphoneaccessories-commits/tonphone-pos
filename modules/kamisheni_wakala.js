// Mfumo wa Nje: Usimamizi na Malipo ya Kamisheni za Mawakala (Tonphone POS Module)
(function() {
  const WAKALA_KEY = 'tonphone_wakala_mauzo_v1';
  const MALIPO_KEY = 'tonphone_malipo_kamisheni_v1';

  // Kitufe cha kuelea juu ya vile vitatu vya mwanzo (bottom: 185px)
  const btn = document.createElement('button');
  btn.innerHTML = '💵 Kamisheni Wakala';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '185px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#059669',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Usimamizi wa Kamisheni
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
    padding: '15px',
    boxSizing: 'border-box'
  });

  modal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:460px; border-radius:12px; padding:18px; max-height:86vh; overflow-y:auto; font-family:sans-serif; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:14px;">
        <h3 style="margin:0; font-size:17px;">💵 Usimamizi wa Kamisheni</h3>
        <button id="close-kam-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Muhtasari Mkuu -->
      <div id="kam-global-summary" style="background:#ecfdf5; border:1px solid #a7f3d0; padding:10px; border-radius:8px; margin-bottom:14px; font-size:13px;"></div>

      <!-- Fomu ya Kulipa Kamisheni -->
      <form id="kam-pay-form" style="display:flex; flex-direction:column; gap:8px; background:#f9fafb; padding:12px; border-radius:8px; border:1px solid #e5e7eb; margin-bottom:16px;">
        <div style="font-weight:bold; font-size:13px; color:#374151;">Lipa Kamisheni kwa Wakala:</div>
        <input type="text" id="kam-agent-name" placeholder="Jina la Wakala (kama lilivyoandikwa kwenye mauzo)" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
        <div style="display:flex; gap:8px;">
          <input type="number" id="kam-pay-amount" placeholder="Kiasi Unacholipa (TZS)" required min="1" style="width:60%; padding:9px; border:1px solid #d1d5db; border-radius:6px;">
          <select id="kam-pay-method" style="width:40%; padding:9px; border:1px solid #d1d5db; border-radius:6px;">
            <option value="Cash">💵 Cash</option>
            <option value="M-Pesa / Tigo">📱 Simu</option>
          </select>
        </div>
        <button type="submit" style="background:#059669; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">✅ Thibitisha Malipo ya Kamisheni</button>
      </form>

      <!-- Orodha ya Salio la Kila Wakala -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">📊 Salio la Kila Wakala</h4>
      <div id="kam-agent-balances" style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;"></div>

      <!-- Historia ya Malipo Yaliyofanyika -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">🧾 Historia ya Malipo ya Kamisheni</h4>
      <div id="kam-payment-history" style="display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  function getMalipo() {
    return JSON.parse(localStorage.getItem(MALIPO_KEY) || '[]');
  }

  function saveMalipo(data) {
    localStorage.setItem(MALIPO_KEY, JSON.stringify(data));
    renderKamisheniManager();
  }

  function renderKamisheniManager() {
    const wakalaSales = JSON.parse(localStorage.getItem(WAKALA_KEY) || '[]');
    const malipoList = getMalipo();

    const agents = {};
    let totalEarnedAll = 0;
    let totalPaidAll = 0;

    // 1. Hesabu kamisheni alizozalisha kila wakala
    wakalaSales.forEach(rec => {
      const name = (rec.jina || 'Asiyejulikana').trim();
      const key = name.toLowerCase();
      if (!agents[key]) {
        agents[key] = { displayName: name, earned: 0, paid: 0, salesCount: 0 };
      }
      const kam = Number(rec.kamisheni || 0);
      agents[key].earned += kam;
      agents[key].salesCount += 1;
      totalEarnedAll += kam;
    });

    // 2. Toa kamisheni ambazo tayari ameshalipwa
    malipoList.forEach(pay => {
      const name = (pay.jina || 'Asiyejulikana').trim();
      const key = name.toLowerCase();
      if (!agents[key]) {
        agents[key] = { displayName: name, earned: 0, paid: 0, salesCount: 0 };
      }
      const amt = Number(pay.kiasi || 0);
      agents[key].paid += amt;
      totalPaidAll += amt;
    });

    const totalRemainingAll = totalEarnedAll - totalPaidAll;

    document.getElementById('kam-global-summary').innerHTML = `
      <div><b>💰 Jumla Kamisheni Zilizozalishwa:</b> ${totalEarnedAll.toLocaleString()} TZS</div>
      <div><b>✅ Jumla Zilizokwisha Lipwa:</b> ${totalPaidAll.toLocaleString()} TZS</div>
      <div style="border-top:1px solid #a7f3d0; margin-top:5px; padding-top:5px;">
        <b>⏳ Salio Linalodaiwa na Mawakala:</b> <span style="color:#b45309;">${totalRemainingAll.toLocaleString()} TZS</span>
      </div>
    `;

    // Onyesha kadi ya salio la kila wakala
    const balEl = document.getElementById('kam-agent-balances');
    const keys = Object.keys(agents);
    balEl.innerHTML = keys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna rekodi za mawakala bado.</p>';

    keys.forEach(k => {
      const a = agents[k];
      const baki = a.earned - a.paid;
      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:10px; font-size:13px; background:#fafafa;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-weight:bold; font-size:14px;">👤 ${a.displayName}</span>
          <span style="background:${baki > 0 ? '#fef3c7' : '#d1fae5'}; color:${baki > 0 ? '#b45309' : '#065f46'}; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:bold;">
            ${baki > 0 ? 'Anadai: ' + baki.toLocaleString() + ' TZS' : 'Amemaliza ✅'}
          </span>
        </div>
        <div style="margin-top:5px; color:#374151; font-size:12px;">
          Jumla Kamisheni: <b>${a.earned.toLocaleString()}</b> | Amelipwa: <b>${a.paid.toLocaleString()}</b> (${a.salesCount} mauzo)
        </div>
      `;
      balEl.appendChild(card);
    });

    // Onyesha historia ya malipo
    const histEl = document.getElementById('kam-payment-history');
    histEl.innerHTML = malipoList.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna malipo yaliyorekodiwa bado.</p>';

    malipoList.forEach((pay, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid #d1fae5; border-radius:8px; padding:8px 10px; font-size:12px; background:#f0fdf4; display:flex; justify-content:space-between; align-items:center;';
      row.innerHTML = `
        <div>
          <b>${pay.jina}</b> amelipwa <b>${Number(pay.kiasi).toLocaleString()} TZS</b> (${pay.njia})
          <div style="color:#6b7280; font-size:11px;">${pay.tarehe}</div>
        </div>
        <button data-idx="${idx}" class="del-kam-pay" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">Futa</button>
      `;
      histEl.appendChild(row);
    });

    document.querySelectorAll('.del-kam-pay').forEach(delBtn => {
      delBtn.onclick = function() {
        const idx = this.getAttribute('data-idx');
        const updated = getMalipo();
        updated.splice(idx, 1);
        saveMalipo(updated);
      };
    });
  }

  btn.onclick = () => { modal.style.display = 'flex'; renderKamisheniManager(); };
  document.getElementById('close-kam-modal').onclick = () => { modal.style.display = 'none'; };

  document.getElementById('kam-pay-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getMalipo();
    list.unshift({
      jina: document.getElementById('kam-agent-name').value.trim(),
      kiasi: document.getElementById('kam-pay-amount').value,
      njia: document.getElementById('kam-pay-method').value,
      tarehe: new Date().toLocaleString('sw-TZ')
    });
    saveMalipo(list);
    e.target.reset();
  };
})();
