// Mfumo wa Nje: Kusahau Password (Wakala) & HQ Kuidhinisha Password Mpya (Tonphone POS Module)
(function() {
  const STAFF_KEY = 'tonphone_mawakala_waliosajiliwa_v1';
  const AUTH_PASS_KEY = 'tonphone_staff_passwords_v1';
  const RESET_REQ_KEY = 'tonphone_password_reset_requests_v1';

  function normalizePhone(p) {
    return (p || '').replace(/\s+/g, '').trim();
  }

  function getStaff() {
    return JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
  }

  function getRequests() {
    return JSON.parse(localStorage.getItem(RESET_REQ_KEY) || '[]');
  }

  function saveRequests(list) {
    localStorage.setItem(RESET_REQ_KEY, JSON.stringify(list));
    updateHQBadge();
  }

  function getPasswords() {
    return JSON.parse(localStorage.getItem(AUTH_PASS_KEY) || '{}');
  }

  function savePasswords(map) {
    localStorage.setItem(AUTH_PASS_KEY, JSON.stringify(map));
  }

  // 1. DIRISHA LA WAKALA KUOMBA KUBADILISHIWA PASSWORD (FORGOT PASSWORD)
  const forgotModal = document.createElement('div');
  Object.assign(forgotModal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: '1000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    boxSizing: 'border-box',
    fontFamily: 'sans-serif'
  });

  forgotModal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:380px; border-radius:14px; padding:20px; color:#1f2937; box-shadow:0 15px 30px rgba(0,0,0,0.4);">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:16px;">🔓 Umesahau Nenosiri (Password)?</h3>
        <button id="close-fp-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:4px 9px; cursor:pointer; font-weight:bold;">✕</button>
      </div>
      <p style="font-size:13px; color:#4b5563; margin-top:0;">
        Ingiza namba yako ya simu iliyosajiliwa na password mpya unayotaka kuweka. Taarifa itatumwa HQ ikubaliwe.
      </p>
      <form id="tp-forgot-form" style="display:flex; flex-direction:column; gap:10px;">
        <input type="tel" id="fp-phone" placeholder="Namba yako ya Simu (mfano: 0712...)" required style="padding:10px; border:1px solid #cbd5e1; border-radius:8px; font-size:14px;">
        <input type="text" id="fp-desired-pass" placeholder="Andika Password Mpya Unayotaka" required style="padding:10px; border:1px solid #cbd5e1; border-radius:8px; font-size:14px;">
        <div id="fp-msg" style="display:none; padding:8px; border-radius:6px; font-size:12px; text-align:center;"></div>
        <button type="submit" style="background:#d97706; color:#fff; border:none; border-radius:8px; padding:11px; font-weight:bold; font-size:14px; cursor:pointer;">
          Tuma Ombi Kwenda HQ ➔
        </button>
      </form>
    </div>
  `;

  // 2. KITUFE CHA HQ KUONA MAOMBI YA PASSWORD MPYA (KINAONYESHA NAMBA YA MAOMBI)
  const hqBtn = document.createElement('button');
  hqBtn.id = 'hq-reset-req-btn';
  Object.assign(hqBtn.style, {
    position: 'fixed',
    bottom: '680px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#d97706',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    cursor: 'pointer'
  });

  // Dirisha la HQ Kuona na Kuidhinisha Maombi
  const hqModal = document.createElement('div');
  Object.assign(hqModal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.65)',
    zIndex: '10002',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '14px',
    boxSizing: 'border-box',
    fontFamily: 'sans-serif'
  });

  hqModal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:450px; border-radius:12px; padding:16px; max-height:86vh; overflow-y:auto; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:16px;">🔔 HQ: Maombi ya Kubadili Password</h3>
        <button id="close-hq-reset-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>
      <div id="hq-reset-list" style="display:flex; flex-direction:column; gap:10px;"></div>
    </div>
  `;

  document.body.appendChild(forgotModal);
  document.body.appendChild(hqBtn);
  document.body.appendChild(hqModal);

  // Chomeka kiungo cha "Umesahau Password?" ndani ya kisanduku cha Login cha awali
  function injectForgotLinkToLogin() {
    const loginForm = document.getElementById('tp-login-form');
    if (loginForm && !document.getElementById('tp-open-forgot-link')) {
      const linkWrap = document.createElement('div');
      linkWrap.style.cssText = 'text-align:right; margin-top:-4px;';
      linkWrap.innerHTML = `
        <button type="button" id="tp-open-forgot-link" style="background:none; border:none; color:#0284c7; font-size:12px; font-weight:bold; text-decoration:underline; cursor:pointer; padding:2px 0;">
          Umesahau Password? Badilisha hapa
        </button>
      `;
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      loginForm.insertBefore(linkWrap, submitBtn);

      document.getElementById('tp-open-forgot-link').onclick = () => {
        document.getElementById('fp-msg').style.display = 'none';
        forgotModal.style.display = 'flex';
      };
    }
  }

  // Jaribu kuchomeka kiungo mara moja na pia subiri kidogo kama login bado haijachorwa
  injectForgotLinkToLogin();
  setTimeout(injectForgotLinkToLogin, 500);

  document.getElementById('close-fp-modal').onclick = () => {
    forgotModal.style.display = 'none';
  };

  // Wakala akituma ombi la kubadilishiwa password
  document.getElementById('tp-forgot-form').onsubmit = (e) => {
    e.preventDefault();
    const phone = normalizePhone(document.getElementById('fp-phone').value);
    const desiredPass = document.getElementById('fp-desired-pass').value.trim();
    const msgEl = document.getElementById('fp-msg');

    const staff = getStaff();
    const found = staff.find(s => normalizePhone(s.simu) === phone);

    if (!found) {
      msgEl.style.display = 'block';
      msgEl.style.background = '#fef2f2';
      msgEl.style.color = '#dc2626';
      msgEl.textContent = '❌ Namba hii haijasajiliwa. Wasiliana na HQ.';
      return;
    }

    const reqs = getRequests();
    // Ondoa ombi la zamani la namba hiyohiyo kama bado halijashughulikiwa
    const filtered = reqs.filter(r => normalizePhone(r.simu) !== phone || r.hali !== 'Inasubiri HQ');
    filtered.unshift({
      jina: found.jina,
      aina: found.aina,
      simu: phone,
      passwordMpya: desiredPass,
      hali: 'Inasubiri HQ',
      tarehe: new Date().toLocaleString('sw-TZ')
    });
    saveRequests(filtered);

    msgEl.style.display = 'block';
    msgEl.style.background = '#ecfdf5';
    msgEl.style.color = '#15803d';
    msgEl.innerHTML = '✅ Ombi limetumwa HQ! Admin akithibitisha utaingia na password yako mpya.';
    e.target.reset();
  };

  function updateHQBadge() {
    const pendingCount = getRequests().filter(r => r.hali === 'Inasubiri HQ').length;
    hqBtn.innerHTML = pendingCount > 0
      ? `🔔 Maombi Password (${pendingCount})`
      : '🔑 Maombi Password';
    hqBtn.style.backgroundColor = pendingCount > 0 ? '#dc2626' : '#d97706';
  }

  function renderHQRequests() {
    const reqs = getRequests();
    const listEl = document.getElementById('hq-reset-list');
    listEl.innerHTML = reqs.length
      ? ''
      : '<p style="font-size:13px; color:#6b7280;">Hakuna wakala aliyeomba kubadilishiwa password bado.</p>';

    reqs.forEach((r, idx) => {
      const isPending = r.hali === 'Inasubiri HQ';
      const card = document.createElement('div');
      card.style.cssText = `border:1px solid ${isPending ? '#fde68a' : '#d1fae5'}; border-radius:8px; padding:11px; font-size:13px; background:${isPending ? '#fffbeb' : '#f0fdf4'};`;
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-weight:bold; font-size:14px;">👤 ${r.jina} (${r.aina})</span>
          <span style="background:${isPending ? '#f59e0b' : '#16a34a'}; color:#fff; padding:2px 7px; border-radius:10px; font-size:10px; font-weight:bold;">
            ${r.hali}
          </span>
        </div>
        <div style="margin-top:4px; color:#374151;">
          📞 Simu: <b>${r.simu}</b> | Muda: <span style="font-size:11px; color:#6b7280;">${r.tarehe}</span>
        </div>
        <div style="margin-top:6px; display:flex; gap:6px; align-items:center;">
          <input type="text" id="hq-edit-pass-${idx}" value="${r.passwordMpya}" style="flex:1; padding:7px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px; font-weight:bold;">
          <button data-idx="${idx}" class="hq-approve-pass-btn" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:8px 11px; font-size:12px; font-weight:bold; cursor:pointer;">
            ✅ Weka Mpya
          </button>
          <button data-idx="${idx}" class="hq-del-req-btn" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:12px;">Futa</button>
        </div>
      `;
      listEl.appendChild(card);
    });

    // HQ ikibonyeza "Weka Mpya"
    document.querySelectorAll('.hq-approve-pass-btn').forEach(btnApp => {
      btnApp.onclick = function() {
        const idx = Number(this.getAttribute('data-idx'));
        const updatedReqs = getRequests();
        const item = updatedReqs[idx];
        const finalPass = document.getElementById(`hq-edit-pass-${idx}`).value.trim();

        if (!finalPass) {
          alert('Andika password mpya kwanza.');
          return;
        }

        // Sasisha password halisi ya kuingia ya wakala huyo
        const passMap = getPasswords();
        passMap[normalizePhone(item.simu)] = finalPass;
        savePasswords(passMap);

        item.passwordMpya = finalPass;
        item.hali = 'Imebadilishwa ✅';
        saveRequests(updatedReqs);
        renderHQRequests();
        alert(`Password mpya "${finalPass}" imewekwa kwa ${item.jina}!`);
      };
    });

    document.querySelectorAll('.hq-del-req-btn').forEach(btnDel => {
      btnDel.onclick = function() {
        const idx = Number(this.getAttribute('data-idx'));
        const updatedReqs = getRequests();
        updatedReqs.splice(idx, 1);
        saveRequests(updatedReqs);
        renderHQRequests();
      };
    });
  }

  updateHQBadge();
  hqBtn.onclick = () => {
    hqModal.style.display = 'flex';
    renderHQRequests();
  };
  document.getElementById('close-hq-reset-modal').onclick = () => {
    hqModal.style.display = 'none';
  };
})();
