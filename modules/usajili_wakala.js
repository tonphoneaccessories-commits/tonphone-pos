// Mfumo wa Nje: Kusajili na Kufuta Wakala wa Mauzo & Wakala wa Mauzo Duka (Tonphone POS Module)
(function() {
  const STAFF_KEY = 'tonphone_mawakala_waliosajiliwa_v1';
  const WAKALA_KEY = 'tonphone_wakala_mauzo_v1';
  const STOO_KEY = 'tonphone_hq_stoo_v1';

  // Kitufe cha kuelea juu ya vile vya awali (bottom: 625px)
  const btn = document.createElement('button');
  btn.innerHTML = '👥 Sajili / Futa Wakala';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '625px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#9333ea',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Usajili na Ufutaji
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
    <div style="background:#fff; width:100%; max-width:460px; border-radius:12px; padding:16px; max-height:88vh; overflow-y:auto; font-family:sans-serif; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:17px;">👥 Usajili & Kufuta Mawakala</h3>
        <button id="close-uw-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Fomu ya Kusajili Mpya -->
      <form id="uw-reg-form" style="display:flex; flex-direction:column; gap:9px; background:#faf5ff; padding:12px; border-radius:8px; border:1px solid #e9d5ff; margin-bottom:14px;">
        <div style="font-weight:bold; font-size:13px; color:#6b21a8;">+ Sajili Mpya:</div>
        <select id="uw-aina" style="padding:9px; border:1px solid #d1d5db; border-radius:6px; font-weight:bold;">
          <option value="Wakala wa Mauzo">🚶 Wakala wa Mauzo (Wa Nje)</option>
          <option value="Wakala wa Mauzo Duka">🏪 Wakala wa Mauzo Duka (Mhudumu)</option>
        </select>
        <input type="text" id="uw-jina" placeholder="Jina Kamili la Wakala" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
        <input type="tel" id="uw-simu" placeholder="Namba ya Simu (mfano: 0712...)" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
        <input type="text" id="uw-eneo" placeholder="Eneo / Jina la Duka Analofanyia Kazi" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
        <button type="submit" style="background:#9333ea; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">✅ Sajili Sasa</button>
      </form>

      <!-- Muhtasari wa Idadi -->
      <div id="uw-summary" style="background:#f3f4f6; padding:9px; border-radius:8px; margin-bottom:12px; font-size:13px;"></div>

      <!-- Kichujio cha Aina -->
      <div style="display:flex; gap:6px; margin-bottom:10px;">
        <button class="uw-filter" data-filter="ALL" style="flex:1; background:#1f2937; color:#fff; border:none; border-radius:6px; padding:7px; font-size:12px; font-weight:bold; cursor:pointer;">Wote</button>
        <button class="uw-filter" data-filter="Wakala wa Mauzo" style="flex:1; background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:7px; font-size:12px; font-weight:bold; cursor:pointer;">🚶 Wakala Nje</button>
        <button class="uw-filter" data-filter="Wakala wa Mauzo Duka" style="flex:1; background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:7px; font-size:12px; font-weight:bold; cursor:pointer;">🏪 Wakala Duka</button>
      </div>

      <!-- Orodha ya Waliosajiliwa + Kitufe cha Kufuta -->
      <div id="uw-staff-list" style="display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  let currentFilter = 'ALL';

  function getStaff() {
    return JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
  }

  function saveStaff(data) {
    localStorage.setItem(STAFF_KEY, JSON.stringify(data));
    renderStaffList();
  }

  document.querySelectorAll('.uw-filter').forEach(fBtn => {
    fBtn.onclick = function() {
      document.querySelectorAll('.uw-filter').forEach(b => {
        b.style.background = '#f3f4f6';
        b.style.color = '#374151';
      });
      this.style.background = '#1f2937';
      this.style.color = '#fff';
      currentFilter = this.getAttribute('data-filter');
      renderStaffList();
    };
  });

  function renderStaffList() {
    const list = getStaff();
    const listEl = document.getElementById('uw-staff-list');
    let countNje = 0;
    let countDuka = 0;

    list.forEach(s => {
      if (s.aina === 'Wakala wa Mauzo') countNje++;
      else countDuka++;
    });

    document.getElementById('uw-summary').innerHTML = `
      <b>🚶 Wakala wa Mauzo (Nje):</b> ${countNje} &nbsp;|&nbsp; <b>🏪 Wakala wa Mauzo Duka:</b> ${countDuka}
    `;

    const filtered = list
      .map((item, origIdx) => ({ ...item, origIdx }))
      .filter(item => currentFilter === 'ALL' || item.aina === currentFilter);

    listEl.innerHTML = filtered.length
      ? ''
      : '<p style="font-size:13px; color:#6b7280;">Hakuna aliyesajiliwa kwenye kundi hili bado.</p>';

    filtered.forEach(s => {
      const isDuka = s.aina === 'Wakala wa Mauzo Duka';
      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:10px; font-size:13px; background:#fafafa; display:flex; justify-content:space-between; align-items:center;';
      card.innerHTML = `
        <div>
          <span style="background:${isDuka ? '#0284c7' : '#059669'}; color:#fff; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">
            ${isDuka ? '🏪 WAKALA DUKA' : '🚶 WAKALA MAUZO'}
          </span>
          <div style="font-weight:bold; font-size:14px; margin-top:4px;">${s.jina}</div>
          <div style="color:#4b5563; font-size:12px;">📞 ${s.simu} • 📍 ${s.eneo}</div>
          <div style="color:#9ca3af; font-size:11px;">Amesajiliwa: ${s.tarehe}</div>
        </div>
        <button data-orig-idx="${s.origIdx}" data-name="${s.jina}" class="del-uw-btn" style="background:#fee2e2; color:#dc2626; border:1px solid #fecaca; border-radius:6px; padding:7px 10px; font-size:12px; font-weight:bold; cursor:pointer;">
          🗑️ Futa
        </button>
      `;
      listEl.appendChild(card);
    });

    // Kazi ya Kufuta Wakala
    document.querySelectorAll('.del-uw-btn').forEach(delBtn => {
      delBtn.onclick = function() {
        const idx = Number(this.getAttribute('data-orig-idx'));
        const name = this.getAttribute('data-name');
        if (!confirm(`Una uhakika unataka kumfuta "${name}" kwenye orodha ya mawakala?`)) return;

        const updated = getStaff();
        updated.splice(idx, 1);
        saveStaff(updated);
      };
    });
  }

  document.getElementById('uw-reg-form').onsubmit = (e) => {
    e.preventDefault();
    const list = getStaff();
    const jina = document.getElementById('uw-jina').value.trim();

    // Zuia kusajili jina lilelile mara mbili kwenye aina hiyohiyo
    const aina = document.getElementById('uw-aina').value;
    const exists = list.some(s => s.jina.toLowerCase() === jina.toLowerCase() && s.aina === aina);
    if (exists) {
      alert(`"${jina}" tayari ameshasajiliwa kama ${aina}!`);
      return;
    }

    list.unshift({
      aina: aina,
      jina: jina,
      simu: document.getElementById('uw-simu').value.trim(),
      eneo: document.getElementById('uw-eneo').value.trim(),
      tarehe: new Date().toLocaleDateString('sw-TZ')
    });
    saveStaff(list);
    e.target.reset();
  };

  btn.onclick = () => { modal.style.display = 'flex'; renderStaffList(); };
  document.getElementById('close-uw-modal').onclick = () => { modal.style.display = 'none'; };
})();
