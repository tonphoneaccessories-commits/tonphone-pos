// Mfumo wa Nje: Ulinzi wa Mfumo & Mawimbi ya Live Signal (Wakala, Duka & HQ Live)
(function() {
  const SESSION_KEY = 'tonphone_active_user_v1';
  const HEARTBEAT_KEY = 'tonphone_live_device_signals_v1';
  const SECURITY_LOG_KEY = 'tonphone_security_audit_v1';
  const DEVICE_ID_KEY = 'tonphone_unique_device_id_v1';

  // Tengeneza kitambulisho cha kipekee cha kila simu au PC
  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase();
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  }

  // Tambua kasi/aina ya mtandao wa simu au PC (5G / 4G / 3G / Wi-Fi)
  function getNetworkInfo() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!navigator.onLine) return 'Offline 🔴';
    if (conn) {
      const type = (conn.effectiveType || '').toUpperCase();
      const speed = conn.downlink ? `${conn.downlink} Mbps` : '';
      return `${type || 'Online'} ${speed ? '(' + speed + ')' : ''} 🟢`;
    }
    return 'Online 🟢';
  }

  function logSecurityEvent(tukio) {
    const logs = JSON.parse(localStorage.getItem(SECURITY_LOG_KEY) || '[]');
    logs.unshift({
      tukio: tukio,
      kifaa: getDeviceId(),
      muda: new Date().toLocaleString('sw-TZ')
    });
    if (logs.length > 50) logs.length = 50;
    localStorage.setItem(SECURITY_LOG_KEY, JSON.stringify(logs));
  }

  // 1. ULINZI WA KUFUNGA SKRINI MTU ASIPOTUMIA APP (AUTO-LOCK DAKIKA 30)
  let lastActivity = Date.now();
  const IDLE_LIMIT_MS = 30 * 60 * 1000; // Dakika 30

  ['click', 'touchstart', 'keydown', 'scroll'].forEach(evt => {
    window.addEventListener(evt, () => { lastActivity = Date.now(); }, { passive: true });
  });

  setInterval(() => {
    const user = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (user && (Date.now() - lastActivity > IDLE_LIMIT_MS)) {
      localStorage.removeItem(SESSION_KEY);
      logSecurityEvent(`Kikao kimefungwa otomatiki (Idle Lock) kwa ${user.jina}`);
      const loginScreen = document.getElementById('tonphone-login-screen');
      const topBar = document.getElementById('tonphone-top-brand-bar');
      if (topBar) topBar.style.display = 'none';
      if (loginScreen) loginScreen.style.display = 'flex';
    }
  }, 15000);

  // 2. ZUIA MATUMIZI YA MAFAILI MENGINE KAMA MTUMIAJI HAJAINGIA (AUTH GUARD)
  document.addEventListener('click', function(e) {
    const user = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    const loginScreen = document.getElementById('tonphone-login-screen');
    if (!user && loginScreen && loginScreen.style.display !== 'none') {
      if (!loginScreen.contains(e.target) && !e.target.closest('#tp-forgot-form')) {
        e.stopPropagation();
        logSecurityEvent('Jaribio la kubonyeza mfumo bila kuingia (Login) limezuiwa');
      }
    }
  }, true);

  // 3. TUMA MAWIMBI YA LIVE SIGNAL (HEARTBEAT) KWENDA HQ LIVE
  async function sendLiveSignal() {
    const user = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (!user) return;

    const devId = getDeviceId();
    const signalData = {
      deviceId: devId,
      jina: user.jina,
      aina: user.aina,
      eneo: user.eneo || 'Haijatajwa',
      mtandao: getNetworkInfo(),
      lastSeenMs: Date.now(),
      muda: new Date().toLocaleTimeString('sw-TZ')
    };

    // Hifadhi ndani ya kifaa
    const allSignals = JSON.parse(localStorage.getItem(HEARTBEAT_KEY) || '{}');
    allSignals[devId] = signalData;
    localStorage.setItem(HEARTBEAT_KEY, JSON.stringify(allSignals));

    // Kama Cloud Sync (Firebase) imeunganishwa, tuma signal hewani kwa HQ Live
    const cloudUrl = (localStorage.getItem('tonphone_cloud_url') || '').replace(/\/+$/, '');
    if (cloudUrl && navigator.onLine) {
      try {
        await fetch(`${cloudUrl}/tonphone_live_signals/${devId}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(signalData)
        });
      } catch (err) {
        // Endelea kimya kimya kama mtandao umeyumba
      }
    }
  }

  // Tuma signal kila baada ya sekunde 10
  setInterval(sendLiveSignal, 10000);
  setTimeout(sendLiveSignal, 1500);

  // 4. KITUFE CHA ULINZI & LIVE RADAR YA HQ
  const btn = document.createElement('button');
  btn.innerHTML = '🛡️ Ulinzi & Live Signal';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '790px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#0f172a',
    color: '#38bdf8',
    border: '2px solid #38bdf8',
    borderRadius: '50px',
    padding: '11px 16px',
    fontSize: '13px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
    cursor: 'pointer'
  });

  const modal = document.createElement('div');
  Object.assign(modal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: '10004',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '14px',
    boxSizing: 'border-box',
    fontFamily: 'sans-serif'
  });

  modal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:470px; border-radius:14px; padding:16px; max-height:88vh; overflow-y:auto; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:16px;">🛡️ Kituo cha Ulinzi & Live Signal</h3>
        <button id="close-uls-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Hali ya Kifaa Hiki -->
      <div id="uls-this-device" style="background:#f0f9ff; border:1px solid #bae6fd; padding:10px; border-radius:8px; font-size:12px; margin-bottom:12px;"></div>

      <!-- Rada ya Vifaa Vyote Vilivyo Hewani (Wakala, Duka & HQ Live) -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#0f172a;">📡 Vifaa Vilivyo Hewani (Live Signals)</h4>
      <div id="uls-live-devices" style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;"></div>

      <!-- Kumbukumbu za Ulinzi (Security Audit Log) -->
      <h4 style="margin:0 0 8px 0; font-size:14px; color:#0f172a;">🔒 Kumbukumbu za Ulinzi wa Mfumo</h4>
      <div id="uls-security-logs" style="display:flex; flex-direction:column; gap:6px;"></div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  async function renderSecurityAndRadar() {
    const devId = getDeviceId();
    const user = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');

    document.getElementById('uls-this-device').innerHTML = `
      <div><b>📱 Kitambulisho cha Kifaa Hiki:</b> ${devId}</div>
      <div style="margin-top:3px;"><b>📶 Hali ya Mtandao:</b> ${getNetworkInfo()}</div>
      <div style="margin-top:3px;"><b>🛡️ Ulinzi:</b> Umewashwa (Auto-Lock Dakika 30 + Auth Guard)</div>
    `;

    // Vuta signals kutoka Cloud kama zipo, au tumia za ndani
    let signalsMap = JSON.parse(localStorage.getItem(HEARTBEAT_KEY) || '{}');
    const cloudUrl = (localStorage.getItem('tonphone_cloud_url') || '').replace(/\/+$/, '');
    if (cloudUrl && navigator.onLine) {
      try {
        const res = await fetch(`${cloudUrl}/tonphone_live_signals.json`);
        if (res.ok) {
          const remoteSignals = await res.json();
          if (remoteSignals) signalsMap = { ...signalsMap, ...remoteSignals };
        }
      } catch (e) {}
    }

    const devListEl = document.getElementById('uls-live-devices');
    const devKeys = Object.keys(signalsMap);
    devListEl.innerHTML = devKeys.length
      ? ''
      : '<p style="font-size:12px; color:#6b7280;">Hakuna kifaa kilichotuma signal bado.</p>';

    const now = Date.now();
    devKeys.forEach(k => {
      const d = signalsMap[k];
      const isOnline = (now - Number(d.lastSeenMs || 0)) < 60000; // Ndani ya dakika 1
      const card = document.createElement('div');
      card.style.cssText = `border:1px solid ${isOnline ? '#86efac' : '#e5e7eb'}; border-radius:8px; padding:9px; font-size:12px; background:${isOnline ? '#f0fdf4' : '#f9fafb'};`;
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:bold;">
          <span>${isOnline ? '🟢' : '⚪'} ${d.jina} (${d.aina})</span>
          <span style="color:${isOnline ? '#15803d' : '#6b7280'};">${isOnline ? 'LIVE HEWANI' : 'Ametoka'}</span>
        </div>
        <div style="color:#374151; margin-top:3px;">
          📍 ${d.eneo} • 📶 ${d.mtandao} • 🆔 ${d.deviceId}
        </div>
        <div style="color:#6b7280; font-size:11px; margin-top:2px;">Signal ya mwisho: ${d.muda}</div>
      `;
      devListEl.appendChild(card);
    });

    // Onyesha kumbukumbu za ulinzi
    const logs = JSON.parse(localStorage.getItem(SECURITY_LOG_KEY) || '[]');
    const logsEl = document.getElementById('uls-security-logs');
    logsEl.innerHTML = logs.length
      ? logs.slice(0, 10).map(l => `
          <div style="border:1px solid #e5e7eb; border-radius:6px; padding:7px; font-size:11px; background:#fafafa;">
            <b>🛡️ ${l.tukio}</b><br>
            <span style="color:#6b7280;">Kifaa: ${l.kifaa} • ${l.muda}</span>
          </div>
        `).join('')
      : '<p style="font-size:12px; color:#6b7280;">Mfumo upo salama. Hakuna tukio la hatari lililorekodiwa.</p>';
  }

  btn.onclick = () => {
    sendLiveSignal();
    modal.style.display = 'flex';
    renderSecurityAndRadar();
  };
  document.getElementById('close-uls-modal').onclick = () => {
    modal.style.display = 'none';
  };
})();
