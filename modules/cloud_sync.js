// Mfumo wa Nje: Usawazishaji wa Simu na PC Zote Mtandaoni (Tonphone POS Cloud Sync)
(function() {
  // Weka linki yako ya Firebase Realtime Database hapa (mfano: 'https://tonphone-pos-default-rtdb.firebaseio.com')
  const CLOUD_DB_URL = '';

  const SYNC_KEYS = [
    'tonphone_wakala_mauzo_v1',
    'tonphone_jumla_rejareja_v1',
    'tonphone_hq_stoo_v1',
    'tonphone_hq_stoo_kuu_v1',
    'tonphone_hq_stoo_imetoka_v1',
    'tonphone_hq_madeni_v1',
    'tonphone_malipo_kamisheni_v1',
    'tonphone_maduka_nje_mauzo_v1'
  ];

  // Kitufe cha kuelea juu ya vile vyote (bottom: 570px)
  const btn = document.createElement('button');
  btn.innerHTML = '☁️ Cloud Sync';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '570px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha (Modal) la Mipangilio ya Cloud Sync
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
    <div style="background:#fff; width:100%; max-width:440px; border-radius:12px; padding:18px; font-family:sans-serif; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:17px;">☁️ Usawazishaji wa Simu & PC</h3>
        <button id="close-sync-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <p style="font-size:13px; color:#374151; margin-top:0;">
        Weka linki ya <b>Firebase Realtime Database</b> ili simu na PC zote zisome na kutuma data mahali pamoja.
      </p>

      <input type="url" id="sync-db-url" placeholder="https://mradi-wako-default-rtdb.firebaseio.com" style="width:100%; box-sizing:border-box; padding:10px; border:1px solid #d1d5db; border-radius:6px; margin-bottom:10px; font-size:13px;">

      <div style="display:flex; gap:8px; margin-bottom:12px;">
        <button id="sync-save-push" style="flex:1; background:#16a34a; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">⬆️ Tuma Data (Push)</button>
        <button id="sync-pull-now" style="flex:1; background:#2563eb; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">⬇️ Vuta Data (Pull)</button>
      </div>

      <div id="sync-status" style="background:#f3f4f6; padding:10px; border-radius:8px; font-size:12px; color:#1f2937;">
        Hali: Inasubiri linki ya Cloud...
      </div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  function getActiveUrl() {
    return (localStorage.getItem('tonphone_cloud_url') || CLOUD_DB_URL || '').replace(/\/+$/, '');
  }

  async function pushToCloud() {
    const url = getActiveUrl();
    const statusEl = document.getElementById('sync-status');
    if (!url) {
      statusEl.innerHTML = '⚠️ Weka linki ya Firebase kwanza.';
      return;
    }
    statusEl.innerHTML = '⏳ Inatuma taarifa mtandaoni...';
    const payload = { updatedAt: new Date().toISOString(), data: {} };
    SYNC_KEYS.forEach(k => {
      payload.data[k] = JSON.parse(localStorage.getItem(k) || '[]');
    });

    try {
      const res = await fetch(`${url}/tonphone_pos_sync.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Imeshindwa kutuma');
      statusEl.innerHTML = `✅ Data zimetumwa kikamilifu (${new Date().toLocaleTimeString('sw-TZ')})`;
    } catch (err) {
      statusEl.innerHTML = '❌ Hitilafu: Hakikisha intaneti ipo na linki ni sahihi.';
    }
  }

  async function pullFromCloud(silent = false) {
    const url = getActiveUrl();
    const statusEl = document.getElementById('sync-status');
    if (!url) return;
    if (!silent) statusEl.innerHTML = '⏳ Inavuta taarifa mpya kutoka mtandaoni...';

    try {
      const res = await fetch(`${url}/tonphone_pos_sync.json`);
      if (!res.ok) throw new Error('Imeshindwa kuvuta');
      const remote = await res.json();
      if (remote && remote.data) {
        SYNC_KEYS.forEach(k => {
          if (Array.isArray(remote.data[k])) {
            localStorage.setItem(k, JSON.stringify(remote.data[k]));
          }
        });
        if (!silent) {
          statusEl.innerHTML = `✅ Taarifa mpya zimepakuliwa (${new Date().toLocaleTimeString('sw-TZ')})`;
        }
      }
    } catch (err) {
      if (!silent) statusEl.innerHTML = '❌ Imeshindwa kuvuta data kutoka mtandaoni.';
    }
  }

  // Sawazisha otomatiki kila baada ya sekunde 30 kama linki imewekwa
  setInterval(() => {
    if (getActiveUrl()) pullFromCloud(true);
  }, 30000);

  btn.onclick = () => {
    document.getElementById('sync-db-url').value = getActiveUrl();
    modal.style.display = 'flex';
  };
  document.getElementById('close-sync-modal').onclick = () => {
    modal.style.display = 'none';
  };

  document.getElementById('sync-save-push').onclick = () => {
    const val = document.getElementById('sync-db-url').value.trim();
    if (val) localStorage.setItem('tonphone_cloud_url', val);
    pushToCloud();
  };

  document.getElementById('sync-pull-now').onclick = () => {
    const val = document.getElementById('sync-db-url').value.trim();
    if (val) localStorage.setItem('tonphone_cloud_url', val);
    pullFromCloud(false);
  };
})();
