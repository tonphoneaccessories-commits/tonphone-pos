// Mfumo wa Nje: Private Local AI Auditor (Inahakiki Mfumo Wote Ndani Bila Kutoa Siri Nje)
(function() {
  const SESSION_KEY = 'tonphone_active_user_v1';

  // Kitufe cha kuelea juu ya vile vya awali (bottom: 845px)
  const btn = document.createElement('button');
  btn.innerHTML = '🤖 Private AI (Uhakiki)';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '845px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#312e81',
    color: '#e0e7ff',
    border: '2px solid #818cf8',
    borderRadius: '50px',
    padding: '11px 16px',
    fontSize: '13px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
    cursor: 'pointer'
  });

  // Dirisha la Private AI Auditor
  const modal = document.createElement('div');
  Object.assign(modal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: '10005',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '14px',
    boxSizing: 'border-box',
    fontFamily: 'sans-serif'
  });

  modal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:480px; border-radius:14px; padding:16px; max-height:90vh; overflow-y:auto; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:10px;">
        <div>
          <h3 style="margin:0; font-size:16px; color:#312e81;">🤖 Private AI: Mkaguzi wa Ndani</h3>
          <div style="font-size:11px; color:#059669; font-weight:bold;">🔒 100% Local Offline — Siri Hazitoki Nje ya Mfumo</div>
        </div>
        <button id="close-ai-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Kitufe cha Kufanya Uhakiki wa Mfumo Wote -->
      <button id="ai-run-full-audit" style="width:100%; background:linear-gradient(135deg, #312e81, #4f46e5); color:#fff; border:none; border-radius:8px; padding:11px; font-weight:bold; font-size:13px; cursor:pointer; margin-bottom:12px;">
        🔍 Hakiki Taarifa Zote za Mfumo Sasa
      </button>

      <!-- Matokeo ya Uhakiki wa Kina -->
      <div id="ai-audit-report" style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;"></div>

      <!-- Sehemu ya Kuuliza Private AI Swali la Ndani -->
      <div style="border-top:1px solid #e5e7eb; padding-top:12px;">
        <div style="font-weight:bold; font-size:13px; color:#1e1b4b; margin-bottom:6px;">💬 Uliza Private AI Kuhusu Biashara Yako:</div>
        <form id="ai-ask-form" style="display:flex; gap:6px; margin-bottom:8px;">
          <input type="text" id="ai-question-input" placeholder="Mfano: Mauzo jumla, Madeni, Stoo iliyobaki, Kamisheni..." required style="flex:1; padding:9px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
          <button type="submit" style="background:#4f46e5; color:#fff; border:none; border-radius:6px; padding:9px 14px; font-weight:bold; cursor:pointer;">Uliza</button>
        </form>
        <div id="ai-chat-answer" style="background:#eef2ff; border:1px solid #c7d2fe; padding:10px; border-radius:8px; font-size:12px; color:#1e1b4b; display:none;"></div>
      </div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  // Soma data zote ndani ya kifaa pekee (Zero External API calls)
  function gatherLocalData() {
    return {
      wakalaSales: JSON.parse(localStorage.getItem('tonphone_wakala_mauzo_v1') || '[]'),
      shopSales: JSON.parse(localStorage.getItem('tonphone_jumla_rejareja_v1') || '[]'),
      dukaNjeSales: JSON.parse(localStorage.getItem('tonphone_maduka_nje_mauzo_v1') || '[]'),
      hqMainStoo: JSON.parse(localStorage.getItem('tonphone_hq_stoo_kuu_v1') || '[]'),
      outStoo: JSON.parse(localStorage.getItem('tonphone_hq_stoo_v1') || '[]'),
      deductedStoo: JSON.parse(localStorage.getItem('tonphone_hq_stoo_imetoka_v1') || '[]'),
      madeniHQ: JSON.parse(localStorage.getItem('tonphone_hq_madeni_v1') || '[]'),
      kamMalipo: JSON.parse(localStorage.getItem('tonphone_malipo_kamisheni_v1') || '[]'),
      staffList: JSON.parse(localStorage.getItem('tonphone_mawakala_waliosajiliwa_v1') || '[]'),
      resetReqs: JSON.parse(localStorage.getItem('tonphone_password_reset_requests_v1') || '[]'),
      securityLogs: JSON.parse(localStorage.getItem('tonphone_security_audit_v1') || '[]'),
      targets: JSON.parse(localStorage.getItem('tonphone_agent_targets_v1') || '{}'),
      bonusClaims: JSON.parse(localStorage.getItem('tonphone_bonus_claims_v1') || '[]')
    };
  }

  function runPrivateAudit() {
    const d = gatherLocalData();
    const reportEl = document.getElementById('ai-audit-report');
    const findings = [];

    // 1. Hakiki Jumla ya Mauzo Yote
    const totWakala = d.wakalaSales.reduce((s, r) => s + Number(r.kiasi || 0), 0);
    const totShop = d.shopSales.reduce((s, r) => s + Number(r.jumla || 0), 0);
    const totDukaNje = d.dukaNjeSales.reduce((s, r) => s + Number(r.kiasi || 0), 0);
    const grandSales = totWakala + totShop + totDukaNje;

    findings.push({
      level: 'info',
      title: '💰 Muhtasari wa Mapato Yote Yaliyohakikiwa',
      detail: `Jumla Kuu: <b>${grandSales.toLocaleString()} TZS</b> (Dukani: ${totShop.toLocaleString()} | Mawakala: ${totWakala.toLocaleString()} | Maduka ya Nje: ${totDukaNje.toLocaleString()})`
    });

    // 2. Hakiki Ulinganifu wa Stoo (HQ vs Nje)
    const hqInPcs = d.hqMainStoo.reduce((s, r) => s + Number(r.idadi || 0), 0);
    const outPcs = d.outStoo.reduce((s, r) => s + Number(r.idadi || 0), 0);
    if (outPcs > hqInPcs) {
      findings.push({
        level: 'warn',
        title: '⚠️ Tahadhari ya Uhakiki wa Stoo HQ',
        detail: `Vipande vilivyotolewa nje (<b>${outPcs} pcs</b>) ni vingi kuliko vilivyoingizwa kwenye Stoo Kuu ya HQ (<b>${hqInPcs} pcs</b>). Hakikisha unaingiza stoo kuu HQ kwanza.`
      });
    } else {
      findings.push({
        level: 'ok',
        title: '✅ Stoo Kuu ya HQ Ipo Sawa',
        detail: `Ziliingia <b>${hqInPcs} pcs</b>, zimetolewa nje <b>${outPcs} pcs</b>, salio HQ ni <b>${hqInPcs - outPcs} pcs</b>.`
      });
    }

    // 3. Hakiki Madeni na Fedha Ambazo Hazijafika HQ
    const unpaidHQ = d.madeniHQ.filter(m => !m.limelipwa).reduce((s, r) => s + Number(r.kiasi || 0), 0);
    const unpaidWakala = d.wakalaSales.filter(w => w.hali && w.hali.includes('Anadaiwa')).reduce((s, r) => s + Number(r.kiasi || 0), 0);
    const pendingDukaCash = d.dukaNjeSales.filter(m => m.hali === 'Bado Ipo Dukani').reduce((s, r) => s + Number(r.kiasi || 0), 0);
    const totalPendingMoney = unpaidHQ + unpaidWakala + pendingDukaCash;

    if (totalPendingMoney > 0) {
      findings.push({
        level: 'warn',
        title: '🚨 Fedha Zilizoko Nje / Madeni Yanayohitaji Ufuatiliaji',
        detail: `Jumla <b>${totalPendingMoney.toLocaleString()} TZS</b> hazijakabidhiwa HQ (Madeni HQ: ${unpaidHQ.toLocaleString()} | Kwa Mawakala: ${unpaidWakala.toLocaleString()} | Maduka ya Nje: ${pendingDukaCash.toLocaleString()}).`
      });
    } else {
      findings.push({
        level: 'ok',
        title: '✅ Hakuna Deni Wala Fedha Iliyokwama Nje',
        detail: 'Kumbukumbu zote zinaonyesha fedha zimekabidhiwa kikamilifu.'
      });
    }

    // 4. Hakiki Maombi ya Password na Usalama
    const pendingPass = d.resetReqs.filter(r => r.hali === 'Inasubiri HQ').length;
    if (pendingPass > 0) {
      findings.push({
        level: 'warn',
        title: '🔑 Maombi ya Kubadili Password',
        detail: `Kuna mawakala <b>${pendingPass}</b> wanasubiri HQ iwawekee password mpya.`
      });
    }

    reportEl.innerHTML = findings.map(f => {
      const bg = f.level === 'warn' ? '#fffbeb' : (f.level === 'ok' ? '#f0fdf4' : '#f8fafc');
      const border = f.level === 'warn' ? '#fde68a' : (f.level === 'ok' ? '#bbf7d0' : '#cbd5e1');
      return `
        <div style="background:${bg}; border:1px solid ${border}; border-radius:8px; padding:10px; font-size:12px;">
          <div style="font-weight:bold; font-size:13px; margin-bottom:3px;">${f.title}</div>
          <div style="color:#374151;">${f.detail}</div>
        </div>
      `;
    }).join('');
  }

  // Mfumo wa Majibu ya Papo Hapo (Private Local NLP)
  document.getElementById('ai-ask-form').onsubmit = (e) => {
    e.preventDefault();
    const q = document.getElementById('ai-question-input').value.trim().toLowerCase();
    const ansEl = document.getElementById('ai-chat-answer');
    const d = gatherLocalData();

    let reply = '';
    if (q.includes('mauzo') || q.includes('faida') || q.includes('mapato')) {
      const totW = d.wakalaSales.reduce((s, r) => s + Number(r.kiasi || 0), 0);
      const totS = d.shopSales.reduce((s, r) => s + Number(r.jumla || 0), 0);
      const totD = d.dukaNjeSales.reduce((s, r) => s + Number(r.kiasi || 0), 0);
      reply = `📊 <b>Ripoti ya Mauzo:</b> Jumla kuu ni <b>${(totW + totS + totD).toLocaleString()} TZS</b> (Dukani: ${totS.toLocaleString()}, Mawakala: ${totW.toLocaleString()}, Maduka ya Nje: ${totD.toLocaleString()}).`;
    } else if (q.includes('deni') || q.includes('madeni')) {
      const uHQ = d.madeniHQ.filter(m => !m.limelipwa).reduce((s, r) => s + Number(r.kiasi || 0), 0);
      const uW = d.wakalaSales.filter(w => w.hali && w.hali.includes('Anadaiwa')).reduce((s, r) => s + Number(r.kiasi || 0), 0);
      reply = `📋 <b>Ripoti ya Madeni:</b> Madeni ya HQ ni <b>${uHQ.toLocaleString()} TZS</b> na fedha zilizo kwa mawakala ni <b>${uW.toLocaleString()} TZS</b>.`;
    } else if (q.includes('stoo') || q.includes('mzigo') || q.includes('stock')) {
      const inHQ = d.hqMainStoo.reduce((s, r) => s + Number(r.idadi || 0), 0);
      const outNje = d.outStoo.reduce((s, r) => s + Number(r.idadi || 0), 0);
      reply = `📦 <b>Ripoti ya Stoo:</b> Stoo kuu HQ iliingiza <b>${inHQ} pcs</b> na ikatoa <b>${outNje} pcs</b> kwenda kwa mawakala na maduka ya nje.`;
    } else if (q.includes('kamisheni') || q.includes('bonus')) {
      const totKam = d.wakalaSales.reduce((s, r) => s + Number(r.kamisheni || 0), 0);
      const paidKam = d.kamMalipo.reduce((s, r) => s + Number(r.kiasi || 0), 0);
      reply = `💵 <b>Kamisheni & Bonus:</b> Jumla ya kamisheni ni <b>${totKam.toLocaleString()} TZS</b>, zimeshalipwa <b>${paidKam.toLocaleString()} TZS</b> (Salio: ${(totKam - paidKam).toLocaleString()} TZS). Waliovuna bonus: <b>${d.bonusClaims.length}</b>.`;
    } else if (q.includes('wakala') || q.includes('wafanyakazi')) {
      reply = `👥 <b>Wafanyakazi Waliosajiliwa:</b> Jumla wapo <b>${d.staffList.length}</b> kwenye mfumo wako.`;
    } else {
      reply = `🤖 Nimehakiki mfumo wako kwa usiri kamili. Unaweza kuniuliza kuhusu: <b>"Mauzo"</b>, <b>"Madeni"</b>, <b>"Stoo"</b>, <b>"Kamisheni"</b>, au <b>"Wakala"</b>.`;
    }

    ansEl.style.display = 'block';
    ansEl.innerHTML = reply;
    e.target.reset();
  };

  document.getElementById('ai-run-full-audit').onclick = runPrivateAudit;

  btn.onclick = () => {
    const activeUser = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (activeUser && activeUser.aina !== 'HQ Admin') {
      alert('🔒 Private AI Auditor inaruhusiwa kwa HQ Admin pekee ili kulinda siri za mfumo.');
      return;
    }
    modal.style.display = 'flex';
    runPrivateAudit();
  };

  document.getElementById('close-ai-modal').onclick = () => {
    modal.style.display = 'none';
  };
})();
