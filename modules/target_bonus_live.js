// Mfumo wa Nje: Target, Bonus, Kamisheni & Historia ya Miamala (Live Sync HQ <-> Wakala)
(function() {
  const TARGET_KEY = 'tonphone_agent_targets_v1';
  const WAKALA_KEY = 'tonphone_wakala_mauzo_v1';
  const MALIPO_KAM_KEY = 'tonphone_malipo_kamisheni_v1';
  const BONUS_CLAIM_KEY = 'tonphone_bonus_claims_v1';
  const SESSION_KEY = 'tonphone_active_user_v1';

  // Kitufe cha kuelea juu ya vile vya awali (bottom: 735px)
  const btn = document.createElement('button');
  btn.innerHTML = '🎯 Target & Bonus (Live)';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '735px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#15803d',
    color: '#ffffff',
    border: '2px solid #fde047',
    borderRadius: '50px',
    padding: '12px 18px',
    fontSize: '14px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
    cursor: 'pointer'
  });

  // Dirisha Kuu (Modal) la Target, Bonus & Historia
  const modal = document.createElement('div');
  Object.assign(modal.style, {
    display: 'none',
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: '10003',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '12px',
    boxSizing: 'border-box',
    fontFamily: 'sans-serif'
  });

  modal.innerHTML = `
    <div style="background:#fff; width:100%; max-width:500px; border-radius:14px; padding:16px; max-height:90vh; overflow-y:auto; color:#1f2937;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:10px; margin-bottom:12px;">
        <h3 style="margin:0; font-size:17px;">🎯 Target, Bonus & Kamisheni (Live)</h3>
        <button id="close-tbl-modal" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:5px 10px; cursor:pointer; font-weight:bold;">Funga ✕</button>
      </div>

      <!-- Kichagua Mtazamo (HQ vs Wakala) -->
      <div style="display:flex; gap:6px; margin-bottom:12px;">
        <button id="tbl-view-hq" style="flex:1; background:#111827; color:#fff; border:none; border-radius:6px; padding:8px; font-size:12px; font-weight:bold; cursor:pointer;">🏢 Mtazamo wa HQ</button>
        <button id="tbl-view-agent" style="flex:1; background:#f3f4f6; color:#374151; border:none; border-radius:6px; padding:8px; font-size:12px; font-weight:bold; cursor:pointer;">👤 Mtazamo wa Wakala</button>
      </div>

      <!-- SEHEMU YA HQ: KUPANGA TARGET NA KUONA MAENDELEO LIVE -->
      <div id="tbl-hq-panel">
        <form id="tbl-set-target-form" style="display:flex; flex-direction:column; gap:8px; background:#f0fdf4; padding:12px; border-radius:8px; border:1px solid #bbf7d0; margin-bottom:14px;">
          <div style="font-weight:bold; font-size:13px; color:#166534;">✍️ HQ: Andika Target & Bonus kwa Wakala:</div>
          <input type="text" id="tbl-agent-name" placeholder="Jina la Wakala (kama lilivyo kwenye mauzo)" required style="padding:9px; border:1px solid #cbd5e1; border-radius:6px;">
          <div style="display:flex; gap:8px;">
            <input type="number" id="tbl-target-amount" placeholder="Target ya Mauzo (TZS)" required min="1" style="width:55%; padding:9px; border:1px solid #cbd5e1; border-radius:6px;">
            <input type="number" id="tbl-bonus-amount" placeholder="Bonus Akifikia (TZS)" required min="0" style="width:45%; padding:9px; border:1px solid #cbd5e1; border-radius:6px;">
          </div>
          <input type="text" id="tbl-target-note" placeholder="Maelezo (mfano: Target ya Wiki / Mwezi)" style="padding:9px; border:1px solid #cbd5e1; border-radius:6px;">
          <button type="submit" style="background:#15803d; color:#fff; border:none; border-radius:6px; padding:10px; font-weight:bold; cursor:pointer;">🚀 Weka / Sasisha Target Live</button>
        </form>

        <!-- Arifa za HQ (Waliofikia Target na Waliovuna Bonus) -->
        <div id="tbl-hq-alerts" style="margin-bottom:12px;"></div>

        <!-- Orodha ya Mawakala Wote na Jinsi Target Zao Zinavyopungua Live -->
        <h4 style="margin:0 0 8px 0; font-size:14px;">📊 Maendeleo ya Target za Mawakala (Live HQ)</h4>
        <div id="tbl-hq-agents-progress" style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;"></div>
      </div>

      <!-- SEHEMU YA WAKALA: KUONA TARGET YAKE IKIPUNGUA, KAMISHENI NA KUVUNA BONUS -->
      <div id="tbl-agent-panel" style="display:none;">
        <div style="margin-bottom:10px;">
          <input type="text" id="tbl-agent-lookup" placeholder="Andika jina lako kuona target yako..." style="width:100%; box-sizing:border-box; padding:9px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
        </div>
        <div id="tbl-agent-dashboard"></div>
      </div>

      <!-- HISTORIA YA MIAMALA INAYOBAKI CHINI MWISHO (KWA WAKALA NA HQ) -->
      <div style="border-top:2px solid #e5e7eb; padding-top:12px; margin-top:14px;">
        <h4 style="margin:0 0 8px 0; font-size:14px; color:#111827;">📜 Historia ya Miamala (Chini Mwishoni)</h4>
        <div id="tbl-bottom-history" style="display:flex; flex-direction:column; gap:7px;"></div>
      </div>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(modal);

  let activeTab = 'HQ';

  function getTargets() { return JSON.parse(localStorage.getItem(TARGET_KEY) || '{}'); }
  function saveTargets(obj) { localStorage.setItem(TARGET_KEY, JSON.stringify(obj)); renderAllTBL(); }

  function getClaims() { return JSON.parse(localStorage.getItem(BONUS_CLAIM_KEY) || '[]'); }
  function saveClaims(arr) { localStorage.setItem(BONUS_CLAIM_KEY, JSON.stringify(arr)); renderAllTBL(); }

  // Badili kati ya HQ na Wakala
  document.getElementById('tbl-view-hq').onclick = () => {
    activeTab = 'HQ';
    document.getElementById('tbl-view-hq').style.background = '#111827';
    document.getElementById('tbl-view-hq').style.color = '#fff';
    document.getElementById('tbl-view-agent').style.background = '#f3f4f6';
    document.getElementById('tbl-view-agent').style.color = '#374151';
    document.getElementById('tbl-hq-panel').style.display = 'block';
    document.getElementById('tbl-agent-panel').style.display = 'none';
    renderAllTBL();
  };

  document.getElementById('tbl-view-agent').onclick = () => {
    activeTab = 'AGENT';
    document.getElementById('tbl-view-agent').style.background = '#15803d';
    document.getElementById('tbl-view-agent').style.color = '#fff';
    document.getElementById('tbl-view-hq').style.background = '#f3f4f6';
    document.getElementById('tbl-view-hq').style.color = '#374151';
    document.getElementById('tbl-hq-panel').style.display = 'none';
    document.getElementById('tbl-agent-panel').style.display = 'block';
    renderAllTBL();
  };

  // HQ kuweka Target na Bonus
  document.getElementById('tbl-set-target-form').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('tbl-agent-name').value.trim();
    const key = name.toLowerCase();
    const targets = getTargets();

    targets[key] = {
      displayName: name,
      targetTZS: Number(document.getElementById('tbl-target-amount').value),
      bonusTZS: Number(document.getElementById('tbl-bonus-amount').value),
      note: document.getElementById('tbl-target-note').value.trim() || 'Target ya Mauzo',
      updatedAt: new Date().toLocaleString('sw-TZ')
    };
    saveTargets(targets);
    e.target.reset();
    alert(`Target ya ${name} imewekwa Live!`);
  };

  // Hesabu takwimu halisi za kila wakala kutoka kwenye mauzo yake
  function computeAgentMetrics() {
    const sales = JSON.parse(localStorage.getItem(WAKALA_KEY) || '[]');
    const paidKam = JSON.parse(localStorage.getItem(MALIPO_KAM_KEY) || '[]');
    const targets = getTargets();
    const claims = getClaims();

    const stats = {};

    // Anza na waliowekewa targets
    Object.keys(targets).forEach(k => {
      stats[k] = {
        displayName: targets[k].displayName,
        salesTotal: 0,
        kamEarned: 0,
        kamPaid: 0,
        targetTZS: targets[k].targetTZS,
        bonusTZS: targets[k].bonusTZS,
        note: targets[k].note,
        hasTarget: true,
        txList: []
      };
    });

    // Jumlisha mauzo na kamisheni za kila wakala
    sales.forEach(s => {
      const name = (s.jina || 'Asiyejulikana').trim();
      const k = name.toLowerCase();
      if (!stats[k]) {
        stats[k] = {
          displayName: name,
          salesTotal: 0,
          kamEarned: 0,
          kamPaid: 0,
          targetTZS: 0,
          bonusTZS: 0,
          note: 'Hajapangiwa Target',
          hasTarget: false,
          txList: []
        };
      }
      stats[k].salesTotal += Number(s.kiasi || 0);
      stats[k].kamEarned += Number(s.kamisheni || 0);
      stats[k].txList.push(s);
    });

    // Toa kamisheni zilizolipwa
    paidKam.forEach(p => {
      const k = (p.jina || '').trim().toLowerCase();
      if (stats[k]) stats[k].kamPaid += Number(p.kiasi || 0);
    });

    // Angalia waliovuna bonus
    Object.keys(stats).forEach(k => {
      const st = stats[k];
      st.remainingToTarget = Math.max(0, st.targetTZS - st.salesTotal);
      st.targetReached = st.hasTarget && st.targetTZS > 0 && st.salesTotal >= st.targetTZS;
      st.pct = st.targetTZS > 0 ? Math.min(100, Math.round((st.salesTotal / st.targetTZS) * 100)) : 0;
      const agentClaims = claims.filter(c => c.agentKey === k);
      st.bonusHarvested = agentClaims.length > 0;
      st.harvestInfo = agentClaims[0] || null;
    });

    return stats;
  }

  function renderAllTBL() {
    const stats = computeAgentMetrics();
    const allSales = JSON.parse(localStorage.getItem(WAKALA_KEY) || '[]');
    const activeUser = getActiveUser();

    // 1. RENDER MTAZAMO WA HQ
    const alertsEl = document.getElementById('tbl-hq-alerts');
    const progListEl = document.getElementById('tbl-hq-agents-progress');
    let alertsHTML = '';
    progListEl.innerHTML = '';

    const keys = Object.keys(stats);
    if (!keys.length) {
      progListEl.innerHTML = '<p style="font-size:13px; color:#6b7280;">Hakuna wakala mwenye target au mauzo bado.</p>';
    }

    keys.forEach(k => {
      const st = stats[k];

      // Arifa za HQ wakala akifikia target au akivuna bonus
      if (st.bonusHarvested) {
        alertsHTML += `
          <div style="background:#fef9c3; border:1px solid #facc15; color:#854d0e; padding:8px 10px; border-radius:8px; font-size:12px; margin-bottom:6px;">
            🏆 <b>BONUS IMEVUNWA:</b> <b>${st.displayName}</b> amevuna bonus ya <b>${st.bonusTZS.toLocaleString()} TZS</b> (${st.harvestInfo.tarehe})!
          </div>
        `;
      } else if (st.targetReached) {
        alertsHTML += `
          <div style="background:#dcfce7; border:1px solid #4ade80; color:#166534; padding:8px 10px; border-radius:8px; font-size:12px; margin-bottom:6px;">
            🎉 <b>TARGET IMEFIKIWA:</b> <b>${st.displayName}</b> amekamilisha target yake ya <b>${st.targetTZS.toLocaleString()} TZS</b>!
          </div>
        `;
      }

      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #e5e7eb; border-radius:10px; padding:11px; background:#f8fafc; font-size:12px;';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:14px; color:#0f172a;">👤 ${st.displayName}</strong>
          <span style="background:${st.targetReached ? '#16a34a' : '#0284c7'}; color:#fff; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:bold;">
            ${st.hasTarget ? st.pct + '%' : 'Hana Target'}
          </span>
        </div>
        ${st.hasTarget ? `
          <div style="margin-top:6px; color:#334155;">
            🎯 Target: <b>${st.targetTZS.toLocaleString()} TZS</b> | Imepungua (Mauzo): <b>-${st.salesTotal.toLocaleString()} TZS</b>
          </div>
          <div style="margin-top:3px; color:${st.remainingToTarget === 0 ? '#15803d' : '#b45309'}; font-weight:bold;">
            ${st.remainingToTarget === 0 ? '✅ Amefikisha Target Yote!' : '⏳ Imebaki Kufika Target: ' + st.remainingToTarget.toLocaleString() + ' TZS'}
          </div>
          <div style="width:100%; height:7px; background:#e2e8f0; border-radius:6px; margin:6px 0; overflow:hidden;">
            <div style="width:${st.pct}%; height:100%; background:${st.targetReached ? '#16a34a' : '#2563eb'};"></div>
          </div>
        ` : ''}
        <div style="display:flex; justify-content:space-between; color:#475569; border-top:1px dashed #cbd5e1; padding-top:5px; margin-top:5px;">
          <span>💵 Kamisheni: <b>${st.kamEarned.toLocaleString()} TZS</b></span>
          <span>🎁 Bonus: <b>${st.bonusTZS.toLocaleString()} TZS</b> ${st.bonusHarvested ? '✅' : ''}</span>
        </div>
      `;
      progListEl.appendChild(card);
    });
    alertsEl.innerHTML = alertsHTML;

    // 2. RENDER MTAZAMO WA WAKALA
    const lookupInput = document.getElementById('tbl-agent-lookup');
    if (!lookupInput.value && activeUser && activeUser.aina !== 'HQ Admin') {
      lookupInput.value = activeUser.jina;
    }
    const searchKey = lookupInput.value.trim().toLowerCase();
    const agentDashEl = document.getElementById('tbl-agent-dashboard');

    if (!searchKey || !stats[searchKey]) {
      agentDashEl.innerHTML = '<p style="font-size:13px; color:#6b7280;">Andika jina lako kamili hapo juu kuona target yako ikipungua, kamisheni na bonus.</p>';
    } else {
      const my = stats[searchKey];
      const kamSalio = my.kamEarned - my.kamPaid;

      agentDashEl.innerHTML = `
        <div style="border:2px solid ${my.targetReached ? '#16a34a' : '#0284c7'}; border-radius:12px; padding:14px; background:#f0f9ff;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h4 style="margin:0; font-size:16px; color:#0f172a;">👤 ${my.displayName}</h4>
            <span style="font-weight:bold; font-size:13px; color:#0369a1;">${my.pct}% Imekamilika</span>
          </div>

          <div style="background:#fff; border-radius:8px; padding:10px; margin-top:10px; font-size:13px;">
            <div>🎯 <b>Target Yako:</b> ${my.targetTZS.toLocaleString()} TZS</div>
            <div style="color:#15803d; margin-top:3px;">📉 <b>Imepungua (Umeuza):</b> -${my.salesTotal.toLocaleString()} TZS</div>
            <div style="color:#b45309; margin-top:3px; font-size:14px;">
              ⏳ <b>Imebaki Kufika Target:</b> <b>${my.remainingToTarget.toLocaleString()} TZS</b>
            </div>
            <div style="width:100%; height:9px; background:#e2e8f0; border-radius:6px; margin-top:8px; overflow:hidden;">
              <div style="width:${my.pct}%; height:100%; background:${my.targetReached ? '#16a34a' : '#0284c7'};"></div>
            </div>
          </div>

          <div style="display:flex; gap:8px; margin-top:10px;">
            <div style="flex:1; background:#ecfdf5; border:1px solid #a7f3d0; padding:9px; border-radius:8px; font-size:12px;">
              <div style="color:#065f46;">💵 Kamisheni Zako</div>
              <div style="font-size:14px; font-weight:bold; color:#047857;">${my.kamEarned.toLocaleString()} TZS</div>
              <div style="font-size:11px; color:#374151;">Salio: ${kamSalio.toLocaleString()} TZS</div>
            </div>
            <div style="flex:1; background:#fefce8; border:1px solid #fde047; padding:9px; border-radius:8px; font-size:12px;">
              <div style="color:#854d0e;">🎁 Bonus Yako</div>
              <div style="font-size:14px; font-weight:bold; color:#a16207;">${my.bonusTZS.toLocaleString()} TZS</div>
              <div style="font-size:11px; color:#374151;">${my.targetReached ? 'Ipo Tayari!' : 'Fikisha Target'}</div>
            </div>
          </div>

          ${my.targetReached && !my.bonusHarvested ? `
            <button id="tbl-harvest-bonus-btn" data-key="${searchKey}" style="width:100%; margin-top:10px; background:#eab308; color:#111827; border:none; border-radius:8px; padding:11px; font-weight:900; font-size:14px; cursor:pointer; box-shadow:0 3px 8px rgba(0,0,0,0.2);">
              🏆 VUNA BONUS YAKO SASA (${my.bonusTZS.toLocaleString()} TZS)
            </button>
          ` : ''}

          ${my.bonusHarvested ? `
            <div style="margin-top:10px; background:#dcfce7; color:#166534; padding:8px; border-radius:8px; text-align:center; font-size:12px; font-weight:bold;">
              ✅ Tayari umevuna bonus yako (${my.harvestInfo.tarehe}) na HQ imeona!
            </div>
          ` : ''}
        </div>
      `;

      const harvestBtn = document.getElementById('tbl-harvest-bonus-btn');
      if (harvestBtn) {
        harvestBtn.onclick = function() {
          const claims = getClaims();
          claims.unshift({
            agentKey: searchKey,
            displayName: my.displayName,
            bonusTZS: my.bonusTZS,
            tarehe: new Date().toLocaleString('sw-TZ')
          });
          saveClaims(claims);
          alert(`Hongera ${my.displayName}! Umevuna bonus ya ${my.bonusTZS.toLocaleString()} TZS na taarifa imefika HQ Live!`);
        };
      }
    }

    // 3. HISTORIA YA MIAMALA CHINI MWISHONI
    const histEl = document.getElementById('tbl-bottom-history');
    const filteredSales = (activeTab === 'AGENT' && searchKey)
      ? allSales.filter(s => (s.jina || '').trim().toLowerCase() === searchKey)
      : allSales;

    histEl.innerHTML = filteredSales.length
      ? ''
      : '<p style="font-size:12px; color:#6b7280;">Hakuna historia ya miamala bado.</p>';

    filteredSales.forEach(tx => {
      const row = document.createElement('div');
      row.style.cssText = 'border:1px solid #e5e7eb; border-radius:8px; padding:8px 10px; font-size:12px; background:#fafafa; display:flex; justify-content:space-between; align-items:center;';
      row.innerHTML = `
        <div>
          <b>${tx.jina}</b> • ${tx.bidhaa}
          <div style="color:#6b7280; font-size:11px;">${tx.tarehe} • ${tx.hali || ''}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:bold; color:#111827;">${Number(tx.kiasi).toLocaleString()} TZS</div>
          <div style="color:#059669; font-size:11px;">Kam: +${Number(tx.kamisheni || 0).toLocaleString()}</div>
        </div>
      `;
      histEl.appendChild(row);
    });
  }

  document.getElementById('tbl-agent-lookup').oninput = () => renderAllTBL();

  // Sasisha Live kila baada ya sekunde 5 dirisha likiwa wazi
  setInterval(() => {
    if (modal.style.display === 'flex') renderAllTBL();
  }, 5000);

  btn.onclick = () => {
    modal.style.display = 'flex';
    renderAllTBL();
  };
  document.getElementById('close-tbl-modal').onclick = () => {
    modal.style.display = 'none';
  };
})();
