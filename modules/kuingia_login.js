// Mfumo wa Nje: Skrini ya Kuingia (Login Katikati) & Nembo ya Tonphone Accessories
(function() {
  const STAFF_KEY = 'tonphone_mawakala_waliosajiliwa_v1';
  const AUTH_PASS_KEY = 'tonphone_staff_passwords_v1';
  const SESSION_KEY = 'tonphone_active_user_v1';

  // Akaunti Kuu ya Admin (unaweza kubadilisha namba na password hii baada ya kuingia)
  const DEFAULT_ADMIN = {
    jina: 'Admin HQ (Tonphone)',
    simu: '0700000000',
    pass: '1234',
    aina: 'HQ Admin',
    eneo: 'Makao Makuu'
  };

  function getStaff() {
    return JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
  }

  function getPasswords() {
    return JSON.parse(localStorage.getItem(AUTH_PASS_KEY) || '{}');
  }

  function savePasswords(map) {
    localStorage.setItem(AUTH_PASS_KEY, JSON.stringify(map));
  }

  function getActiveUser() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  }

  function normalizePhone(p) {
    return (p || '').replace(/\s+/g, '').trim();
  }

  // 1. Tengeneza Skrini ya Kuingia (Inayokaa Katikati Kabisa ya Kioo cha Simu)
  const loginOverlay = document.createElement('div');
  loginOverlay.id = 'tonphone-login-screen';
  Object.assign(loginOverlay.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100dvh',
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    backgroundImage: 'radial-gradient(circle at top, #1e293b 0%, #090d16 100%)',
    zIndex: '999999',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    boxSizing: 'border-box',
    overflowY: 'auto',
    fontFamily: 'sans-serif'
  });

  // Nembo (Logo) ya Ton-Phone & Accessories (Kushoto) + Jina (Kulia) + Fomu Katikati
  loginOverlay.innerHTML = `
    <div id="tp-login-card" style="background:#ffffff; width:100%; max-width:380px; border-radius:16px; padding:22px 20px; box-shadow:0 20px 40px rgba(0,0,0,0.5); text-align:center; color:#1e293b; margin:auto;">
      
      <!-- KICHWA CHA LOGIN: LOGO KUSHOTO + JINA KULIA (MANDHARI NYEUSI KAMA LOGO) -->
      <div style="background:#000000; border-left:5px solid #f59e0b; border-top:1px solid #eab308; border-right:1px solid #eab308; border-bottom:1px solid #eab308; border-radius:12px; padding:12px 14px; display:flex; align-items:center; justify-content:center; gap:12px; margin-bottom:16px; box-shadow:0 4px 12px rgba(0,0,0,0.25);">
        
        <!-- 1. Logo yako halisi inaanza kushoto -->
        <img 
          src="FB_IMG_1795624706360.jpg" 
          alt="Ton-Phone Logo" 
          style="width:58px; height:58px; object-fit:contain; flex-shrink:0; border-radius:6px; background:#000000;"
          onerror="this.onerror=null; this.src='icon-192.png';"
        />

        <!-- 2. Jina linafuata kulia -->
        <div style="text-align:left;">
          <div style="font-size:15px; font-weight:900; letter-spacing:0.4px; color:#facc15; line-height:1.2;">
            TON-PHONE & ACCESSORIES
          </div>
          <div style="font-size:11px; font-weight:600; color:#e2e8f0; margin-top:3px;">
            Ingia kwa Namba ya Simu na Password
          </div>
        </div>

      </div>

      <!-- Fomu ya Kuingia -->
      <form id="tp-login-form" style="display:flex; flex-direction:column; gap:12px; text-align:left;">
        <div>
          <label style="font-size:12px; font-weight:bold; color:#334155; display:block; margin-bottom:4px;">📞 Namba ya Simu</label>
          <input type="tel" id="tp-login-phone" placeholder="Mfano: 0712345678" required style="width:100%; box-sizing:border-box; padding:11px; border:1px solid #cbd5e1; border-radius:8px; font-size:15px;">
        </div>

        <div>
          <label style="font-size:12px; font-weight:bold; color:#334155; display:block; margin-bottom:4px;">🔒 Nenosiri (Password)</label>
          <input type="password" id="tp-login-pass" placeholder="Ingiza password yako" required style="width:100%; box-sizing:border-box; padding:11px; border:1px solid #cbd5e1; border-radius:8px; font-size:15px;">
        </div>

        <div id="tp-login-error" style="display:none; background:#fef2f2; color:#dc2626; border:1px solid #fecaca; padding:8px; border-radius:6px; font-size:12px; text-align:center;"></div>

        <button type="submit" style="background:linear-gradient(135deg, #0284c7, #16a34a); color:#ffffff; border:none; border-radius:8px; padding:12px; font-size:15px; font-weight:bold; cursor:pointer; margin-top:4px; box-shadow:0 4px 10px rgba(22,163,74,0.3);">
          Ingia Kwenye Mfumo ➔
        </button>
      </form>

      <div style="margin-top:14px; font-size:11px; color:#94a3b8;">
        Admin Mkuu: <b>0700000000</b> | Pass: <b>1234</b><br>
        (Mawakala wapya wanatumia password walizopangiwa baada ya usajili)
      </div>
    </div>
  `;

  // 2. Bango Dogo la Juu Ndani ya App (Logo Kushoto + Jina Kulia)
  const topBrandBar = document.createElement('div');
  topBrandBar.id = 'tonphone-top-brand-bar';
  Object.assign(topBrandBar.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    backgroundColor: '#000000',
    color: '#ffffff',
    zIndex: '9998',
    display: 'none',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 14px',
    boxSizing: 'border-box',
    boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
    fontFamily: 'sans-serif'
  });

  // Dirisha la Admin Kupangia Mawakala Password Zao
  const passModal = document.createElement('div');
  Object.assign(passModal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.65)',
    zIndex: '10001',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '15px',
    boxSizing: 'border-box',
    fontFamily: 'sans-serif'
  });

  passModal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:420px; border-radius:12px; padding:16px; max-height:85vh; overflow-y:auto; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:16px;">🔑 Weka / Badili Password za Mawakala</h3>
        <button id="close-tp-pass-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:4px 9px; cursor:pointer; font-weight:bold;">✕</button>
      </div>
      <form id="tp-set-pass-form" style="display:flex; flex-direction:column; gap:9px;">
        <input type="tel" id="tp-target-phone" placeholder="Namba ya Simu ya Wakala Aliyesajiliwa" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
        <input type="text" id="tp-new-pass" placeholder="Weka Password Mpya (mfano: 4567)" required style="padding:9px; border:1px solid #d1d5db; border-radius:6px;">
        <button type="submit" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">Hifadhi Password</button>
      </form>
      <div id="tp-registered-preview" style="margin-top:14px; font-size:12px;"></div>
    </div>
  `;

  document.body.appendChild(loginOverlay);
  document.body.appendChild(topBrandBar);
  document.body.appendChild(passModal);

  // Hakikisha kadi ya login inabaki katikati ya kioo kibodi ya simu ikifunguka
  const phoneField = document.getElementById('tp-login-phone');
  const passField = document.getElementById('tp-login-pass');
  const loginCard = document.getElementById('tp-login-card');

  [phoneField, passField].forEach(input => {
    input.addEventListener('focus', () => {
      setTimeout(() => {
        loginCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 250);
    });
  });

  function renderTopBar(user) {
    topBrandBar.style.display = 'flex';
    topBrandBar.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px;">
        <img src="FB_IMG_1795624706360.jpg" alt="Logo" style="width:36px; height:36px; object-fit:contain; border-radius:6px; background:#000000;" onerror="this.onerror=null; this.src='icon-192.png';" />
        <div>
          <div style="font-size:13px; font-weight:900; letter-spacing:0.4px; color:#facc15;">TON-PHONE & ACCESSORIES</div>
          <div style="font-size:11px; color:#94a3b8;">👤 ${user.jina} (${user.aina})</div>
        </div>
      </div>
      <div style="display:flex; gap:6px;">
        <button id="tp-open-pass-mgr" style="background:#334155; color:#fff; border:none; border-radius:6px; padding:6px 9px; font-size:11px; font-weight:bold; cursor:pointer;">🔑 Pass</button>
        <button id="tp-logout-btn" style="background:#dc2626; color:#fff; border:none; border-radius:6px; padding:6px 9px; font-size:11px; font-weight:bold; cursor:pointer;">Toka</button>
      </div>
    `;

    document.getElementById('tp-logout-btn').onclick = () => {
      localStorage.removeItem(SESSION_KEY);
      topBrandBar.style.display = 'none';
      loginOverlay.style.display = 'flex';
    };

    document.getElementById('tp-open-pass-mgr').onclick = () => {
      passModal.style.display = 'flex';
      renderRegisteredPreview();
    };
  }

  function renderRegisteredPreview() {
    const staff = getStaff();
    const passMap = getPasswords();
    const box = document.getElementById('tp-registered-preview');
    if (!staff.length) {
      box.innerHTML = '<p style="color:#6b7280;">Hakuna wakala aliyesajiliwa bado. Sajili kwanza kwenye "Sajili / Futa Wakala".</p>';
      return;
    }
    box.innerHTML = '<b>Orodha ya Waliosajiliwa & Hali ya Password:</b><br><br>' + staff.map(s => {
      const p = passMap[normalizePhone(s.simu)];
      return `<div style="padding:6px; border:1px solid #e5e7eb; border-radius:6px; margin-bottom:6px;">
        <b>${s.jina}</b> (${s.aina})<br>
        Simu: <b>${s.simu}</b> | Password: <b>${p ? p : '1234 (Ya awali)'}</b>
      </div>`;
    }).join('');
  }

  document.getElementById('close-tp-pass-modal').onclick = () => {
    passModal.style.display = 'none';
  };

  document.getElementById('tp-set-pass-form').onsubmit = (e) => {
    e.preventDefault();
    const phone = normalizePhone(document.getElementById('tp-target-phone').value);
    const newPass = document.getElementById('tp-new-pass').value.trim();
    const map = getPasswords();
    map[phone] = newPass;
    savePasswords(map);
    e.target.reset();
    renderRegisteredPreview();
    alert('Password imehifadhiwa kikamilifu!');
  };

  // Mchakato wa Kuingia (Login Validation)
  document.getElementById('tp-login-form').onsubmit = (e) => {
    e.preventDefault();
    const phoneInput = normalizePhone(document.getElementById('tp-login-phone').value);
    const passInput = document.getElementById('tp-login-pass').value.trim();
    const errEl = document.getElementById('tp-login-error');

    const passMap = getPasswords();

    // 1. Angalia kama ni Admin Mkuu
    const adminPass = passMap[DEFAULT_ADMIN.simu] || DEFAULT_ADMIN.pass;
    if (phoneInput === DEFAULT_ADMIN.simu && passInput === adminPass) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(DEFAULT_ADMIN));
      errEl.style.display = 'none';
      loginOverlay.style.display = 'none';
      renderTopBar(DEFAULT_ADMIN);
      return;
    }

    // 2. Angalia kwenye orodha ya Mawakala Waliosajiliwa
    const staffList = getStaff();
    const foundUser = staffList.find(s => normalizePhone(s.simu) === phoneInput);

    if (!foundUser) {
      errEl.textContent = '❌ Namba hii ya simu haijasajiliwa kwenye mfumo!';
      errEl.style.display = 'block';
      return;
    }

    // Password ya awali ni '1234' kama Admin hajampangia nyingine
    const expectedPass = passMap[phoneInput] || '1234';
    if (passInput !== expectedPass) {
      errEl.textContent = '❌ Nenosiri (Password) uliloingiza si sahihi!';
      errEl.style.display = 'block';
      return;
    }

    // Amefaulu kuingia
    localStorage.setItem(SESSION_KEY, JSON.stringify(foundUser));
    errEl.style.display = 'none';
    loginOverlay.style.display = 'none';
    renderTopBar(foundUser);
  };

  // Angalia kama mtumiaji alishawahi kuingia awali
  const existingUser = getActiveUser();
  if (existingUser) {
    loginOverlay.style.display = 'none';
    renderTopBar(existingUser);
  }
})();
