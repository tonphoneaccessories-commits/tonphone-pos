// Mfumo wa Nje: Kuwekea Stoo Maduka ya Nje (Tonphone POS Module)
(function() {
  const STOO_KEY = 'tonphone_hq_stoo_v1';

  // Kitufe cha kuelea juu ya vile sita vya awali (bottom: 350px)
  const btn = document.createElement('button');
  btn.innerHTML = '🚚 Weka Stoo Maduka';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '350px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#0f766e',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Kuwekea Stoo Maduka ya Nje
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
        <h3 style="margin:0; font-size:17px;">🚚 Kuwekea Stoo Maduka ya Nje</h3>
        <button id="close-sm-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Fomu ya Kuweka Stoo Kwenye Duka la Nje -->
      <form id="sm-add-form" style="display:flex; flex-direction:column; gap:10px; background:#f0fdfa; padding:12px; border-radius:8px; border:1px solid #99f6e4; margin-bottom:16px;">
        <input type="text" id="sm-duka-jina" placeholder="Jina la Duka (mfano: Duka Kariakoo / Tawi Arusha)" required style="padding:10px; border:1px solid #d1d5db; border-radius:6px;">
        <input type="text" id="sm-bidhaa" placeholder="Jina la Bidhaa (mfano: Simu Infinix, Chaja, Vioo)" required style="padding:10px; border:1px solid #d1d5db; border-radius:6px;">
        <div style="display:flex; gap:8px;">
          <input type="number" id="sm-idadi" placeholder="Idadi (Pcs)" required min="1" style="width:45%; padding:10px; border:1px solid #d1d5db; border-radius:6px;">
          <input type="number" id="sm-bei" placeholder="Bei ya Kimoja (TZS)" required min="1" style="width:55%; padding:10px; border:1px solid #d1d5db; border-radius:6px;">
        </div>
        <button type="submit" style="background:#0f766e; color:#fff; border:none; border-radius:6px; padding:11px; font-weight:bold; cursor:pointer;">+ Ingiza Stoo Dukani</button>
      </form>

      <!-- Muhtasari wa Stoo za Maduka Yote -->
      <div id="sm-summary" style="background:#f3f4f6; padding:10px; border-radius:8px; margin-bottom:14px; font-size:13px;"></div>

      <!-- Jumla ya Stoo Kwenye Kila Duka -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">🏬 Jumla ya Stoo kwa Kila Duka</h4>
      <div id="sm-branch-totals" style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;"></div>

      <!-- Historia ya Stoo Zilizopelekwa Madukani -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">📜 Historia ya Mizigo Iliyopelekwa Madukani</h4>
      <div id="sm-history-list" style="display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  function getAllStoo() {
    return JSON.parse(localStorage.getItem(STOO_KEY) || '[]');
  }

  function saveAllStoo(data) {
    localStorage.setItem(STOO_KEY, JSON.stringify(data));
    renderStooMaduka();
  }

  function renderStooMaduka() {
    const allStoo = getAllStoo();
    // Chuja stoo za maduka ya nje pekee
    const dukaStoo = allStoo.map((item, originalIdx) => ({ ...item, originalIdx }))
                            .filter(item => item.aina === 'Duka la Nje');

    const perBranch = {};
    let totalPieces = 0;
    let totalValue = 0;

    dukaStoo.forEach(item => {
      const name = (item.mlengwa || 'Duka Lisilojulikana').trim();
      const key = name.toLowerCase();
      const qty = Number(item.idadi || 0);
      const val = qty * Number(item.bei || 0);

      totalPieces += qty;
      totalValue += val;

      if (!perBranch[key]) {
        perBranch[key] = { displayName: name, pieces: 0, value: 0 };
      }
      perBranch[key].pieces += qty;
      perBranch[key].value += val;
    });

    document.getElementById('sm-summary').innerHTML = `
      <div><b>📦 Jumla ya Bidhaa Maduka ya Nje:</b> ${totalPieces.toLocaleString()} pcs</div>
      <div style="margin-top:4px;"><b>💰 Thamani Kuu ya Stoo Madukani:</b> ${totalValue.toLocaleString()} TZS</div>
    `;

    // Onyesha jumla ya stoo kwenye kila duka
    const totalsEl = document.getElementById('sm-branch-totals');
    const keys = Object.keys(perBranch);
    totalsEl.innerHTML = keys.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna duka lililowekewa stoo bado.</p>';

    keys.forEach(k => {
      const b = perBranch[k];
      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #99f6e4; border-radius:8px; padding:10px; font-size:13px; background:#f0fdfa; display:flex; justify-content:space-between; align-items:center;';
      card.innerHTML = `
        <div>
          <div style="font-weight:bold; font-size:14px; color:#115e59;">🏬 ${b.displayName}</div>
          <div style="font-size:12px; color:#374151; margin-top:2px;">Jumla ya Mzigo: <b>${b.pieces.toLocaleString()} pcs</b></div>
        </div>
        <div style="font-weight:bold; color:#0f766e;">${b.value.toLocaleString()} TZS</div>
      `;
      totalsEl.appendChild(card);
    });

    // Onyesha historia ya mizigo iliyopelekwa madukani
    const histEl = document.getElementById('sm-history-list');
    histEl.innerHTML = dukaStoo.length ? '' : '<p style="font-size:13px; color:#6b7280;">Hakuna historia bado.</p>';

    dukaStoo.forEach(item => {
      const thamani = Number(item.idadi) * Number(item.bei);
      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:9px; font-size:12px; background:#fafafa;';
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold;">
          <span>🏬 ${item.mlengwa} — ${item.bidhaa}</span>
          <button data-orig-idx="${item.originalIdx}" class="del-sm-item" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:11px;">Futa</button>
        </div>
        <div style="margin-top:3px; color:#374151;">Imeingizwa: <b>+${item.idadi} pcs</b> (@ ${Number(item.bei).toLocaleString()} TZS) = <b>${thamani.toLocaleString()} TZS</b></div>
        <div style="margin-top:2px; color:#6b7280; font-size:11px;">Tarehe: ${item.tarehe}</div>
      `;
      histEl.appendChild(row);
    });

    document.querySelectorAll('.del-sm-item').forEach(delBtn => {
      delBtn.onclick = function() {
        const origIdx = Number(this.getAttribute('data-orig-idx'));
        const updated = getAllStoo();
        updated.splice(origIdx, 1);
        saveAllStoo(updated);
      };
    });
  }

  btn.onclick = () => { modal.style.display = 'flex'; renderStooMaduka(); };
  document.getElementById('close-sm-modal').onclick = () => { modal.style.display = 'none'; };

  document.getElementById('sm-add-form').onsubmit = (e) => {
    e.preventDefault();
    const allStoo = getAllStoo();
    allStoo.unshift({
      aina: 'Duka la Nje',
      mlengwa: document.getElementById('sm-duka-jina').value.trim(),
      bidhaa: document.getElementById('sm-bidhaa').value.trim(),
      idadi: Number(document.getElementById('sm-idadi').value),
      bei: Number(document.getElementById('sm-bei').value),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveAllStoo(allStoo);
    e.target.reset();
  };
})();
