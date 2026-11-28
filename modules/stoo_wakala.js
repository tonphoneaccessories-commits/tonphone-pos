// Mfumo wa Nje: Kuongezea Wakala wa Mauzo Stoo (Tonphone POS Module)
(function() {
  const STOO_KEY = 'tonphone_hq_stoo_v1';

  // Kitufe cha kuelea juu ya vile vinne vya awali (bottom: 240px)
  const btn = document.createElement('button');
  btn.innerHTML = '📦 Ongeza Stoo Wakala';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '240px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#ea580c',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Kuongezea Wakala Stoo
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
        <h3 style="margin:0; font-size:17px;">📦 Ongezea Wakala wa Mauzo Stoo</h3>
        <button id="close-sw-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Fomu ya Kumuongezea Wakala Mzigo -->
      <form id="sw-add-form" style="display:flex; flex-direction:column; gap:10px; background:#fff7ed; padding:12px; border-radius:8px; border:1px solid #fed7aa; margin-bottom:16px;">
        <input type="text" id="sw-jina" placeholder="Jina la Wakala (mfano: Juma)" required style="padding:10px; border:1px solid #d1d5db; border-radius:6px;">
        <input type="text" id="sw-bidhaa" placeholder="Bidhaa Unayomuongezea (mfano: Earphones, Betri)" required style="padding:10px; border:1px solid #d1d5db; border-radius:6px;">
        <div style="display:flex; gap:8px;">
          <input type="number" id="sw-idadi" placeholder="Idadi Mpya (Pcs)" required min="1" style="width:45%; padding:10px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="number" id="sw-bei" placeholder="Bei ya Kimoja (TZS)" required min="1" style="width:55%; padding:10px; border:1px solid #d1d5db; border-radius:6px;">
        </div>
        <button type="submit" style="background:#ea580c; color:#fff; border:none; border-radius:6px; padding:11px; font-weight:bold; cursor:pointer;">+ Ongeza Stoo kwa Wakala</button>
      </form>

      <!-- Muhtasari wa Stoo za Mawakala -->
      <div id="sw-summary" style="background:#f3f4f6; padding:10px; border-radius:8px; margin-bottom:14px; font-size:13px;"></div>

      <!-- Jumla ya Mizigo Aliyonayo Kila Wakala -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">👤 Jumla ya Stoo kwa Kila Wakala</h4>
      <div id="sw-agent-totals" style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;"></div>

      <!-- Historia ya Mizigo Aliyoongezewa -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">📜 Historia ya Stoo Zilizoongezwa</h4>
      <div id="sw-history-list" style="display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  function getAllStoo() {
    return JSON.parse(localStorage.getItem(STOO_KEY) || '[]');
  }

  function saveAllStoo(data) {
    localStorage.setItem(STOO_KEY, JSON.stringify(data));
    renderStooWakala();
  }

  function renderStooWakala() {
    const allStoo = getAllStoo();
    // Chuja stoo za mawakala pekee
    const wakalaStoo = allStoo.map((item, originalIdx) => ({ ...item, originalIdx }))
                               .filter(item => item.aina === 'Wakala');

    const perAgent = {};
    let totalPieces = 0;
    let totalValue = 0;

    wakalaStoo.forEach(item => {
      const name = (item.mlengwa || 'Asiyejulikana').trim();
      const key = name.toLowerCase();
      const qty = Number(item.idadi || 0);
      const val = qty * Number(item.bei || 0);

      totalPieces += qty;
      totalValue += val;

      if (!perAgent[key]) {
        perAgent[key] = { displayName: name, pieces: 0, value: 0 };
      }
      perAgent[key].pieces += qty;
      perAgent[key].value += val;
    });

    document.getElementById('sw-summary').innerHTML = `
      <div><b>📦 Jumla ya Vipande (Pcs) kwa Mawakala:</b> ${totalPieces.toLocaleString()} pcs</div>
      <div style="margin-top:4px;"><b>💰 Thamani ya Stoo Zote za Mawakala:</b> ${totalValue.toLocaleString()} TZS</div>
    `;

    // Onyesha jumla ya kila wakala
    const totalsEl = document.getElementById('sw-agent-totals');
    const keys = Object.keys(perAgent);
    totalsEl.innerHTML = keys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna wakala aliyeongezewa stoo bado.</p>';

    keys.forEach(k => {
      const a = perAgent[k];
      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #fed7aa; border-radius:8px; padding:10px; font-size:13px; background:#fff7ed; display:flex; justify-content:space-between; align-items:center;';
      card.innerHTML = `
        <div>
          <div style="font-weight:bold; font-size:14px; color:#9a3412;">👤 ${a.displayName}</div>
          <div style="font-size:12px; color:#374151; margin-top:2px;">Jumla ya Mzigo: <b>${a.pieces.toLocaleString()} pcs</b></div>
        </div>
        <div style="font-weight:bold; color:#c2410c;">${a.value.toLocaleString()} TZS</div>
      `;
      totalsEl.appendChild(card);
    });

    // Onyesha historia ya nyongeza zote
    const histEl = document.getElementById('sw-history-list');
    histEl.innerHTML = wakalaStoo.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna historia bado.</p>';

    wakalaStoo.forEach(item => {
      const thamani = Number(item.idadi) * Number(item.bei);
      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:9px; font-size:12px; background:#fafafa;';
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold;">
          <span>👤 ${item.mlengwa} — ${item.bidhaa}</span>
          <button data-orig-idx="${item.originalIdx}" class="del-sw-item" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">Futa</button>
        </div>
        <div style="margin-top:3px; color:#374151;">Aliongezewa: <b>+${item.idadi} pcs</b> (@ ${Number(item.bei).toLocaleString()} TZS) = <b>${thamani.toLocaleString()} TZS</b></div>
        <div style="margin-top:2px; color:#6b7280; font-size:11px;">Tarehe: ${item.tarehe}</div>
      `;
      histEl.appendChild(row);
    });

    document.querySelectorAll('.del-sw-item').forEach(delBtn => {
      delBtn.onclick = function() {
        const origIdx = Number(this.getAttribute('data-orig-idx'));
        const updated = getAllStoo();
        updated.splice(origIdx, 1);
        saveAllStoo(updated);
      };
    });
  }

  btn.onclick = () => { modal.style.display = 'flex'; renderStooWakala(); };
  document.getElementById('close-sw-modal').onclick = () => { modal.style.display = 'none'; };

  document.getElementById('sw-add-form').onsubmit = (e) => {
    e.preventDefault();
    const allStoo = getAllStoo();
    allStoo.unshift({
      aina: 'Wakala',
      mlengwa: document.getElementById('sw-jina').value.trim(),
      bidhaa: document.getElementById('sw-bidhaa').value.trim(),
      idadi: Number(document.getElementById('sw-idadi').value),
      bei: Number(document.getElementById('sw-bei').value),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveAllStoo(allStoo);
    e.target.reset();
  };
})();
