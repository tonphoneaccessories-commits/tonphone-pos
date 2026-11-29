(function () {
  function sasishaLogoLogin() {
    // Tafuta maandishi ya "TON PHONE" popote kwenye skrini ya kuingia
    const elements = document.querySelectorAll("div, header, section");
    let targetHeader = null;

    elements.forEach(el => {
      const txt = el.textContent || "";
      if (
        txt.includes("TON PHONE") &&
        txt.includes("ACCESSORIES") &&
        txt.includes("+255 712 902 002") &&
        !el.querySelector("input") &&
        el.offsetHeight > 40 &&
        el.offsetHeight < 320
      ) {
        // Chagua boksi la ndani kabisa linaloshikilia logo na namba ya simu
        targetHeader = el;
      }
    });

    if (targetHeader && !targetHeader.dataset.logoFixed) {
      targetHeader.dataset.logoFixed = "true";
      targetHeader.style.background = "#090a0f";
      targetHeader.style.borderLeft = "5px solid #f59e0b";
      targetHeader.style.borderRadius = "8px";
      targetHeader.style.padding = "14px 16px";
      targetHeader.style.display = "flex";
      targetHeader.style.flexDirection = "column";
      targetHeader.style.gap = "10px";

      targetHeader.innerHTML = `
        <div style="display: flex; align-items: center; gap: 14px; text-align: left;">
          <svg width="58" height="36" viewBox="0 0 110 68" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0;">
            <g transform="rotate(-14 55 34)">
              <rect x="6" y="10" width="98" height="48" rx="10" fill="none" stroke="#f59e0b" stroke-width="5"/>
              <rect x="13" y="16" width="84" height="36" rx="5" fill="#090a0f"/>
              <text x="55" y="32" fill="#3b82f6" font-family="Arial, sans-serif" font-weight="900" font-size="11" text-anchor="middle" letter-spacing="0.5">TON PHONE</text>
              <rect x="24" y="36" width="62" height="11" rx="2" fill="#f59e0b"/>
              <text x="55" y="44.5" fill="#090a0f" font-family="Arial, sans-serif" font-weight="900" font-size="7.5" text-anchor="middle" letter-spacing="0.5">ACCESSORIES</text>
            </g>
          </svg>
          <div>
            <div style="color: #f59e0b; font-size: 11px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase;">
              TON-PHONE &amp; ACCESSORIES
            </div>
            <div style="color: #ffffff; font-size: 15px; font-weight: 900; letter-spacing: 0.4px; margin-top: 2px;">
              POS &amp; INVENTORY SYSTEM
            </div>
            <div style="color: #4ade80; font-size: 11px; font-weight: 700; margin-top: 3px;">
              📞 +255 712 902 002 &nbsp;|&nbsp; <span style="color:#f87171;">@ton_phone_accesories</span>
            </div>
          </div>
        </div>
        <div style="border-top: 1px solid #222; padding-top: 8px; text-align: center; color: #facc15; font-size: 12px; font-weight: 700;">
          Ingia kwa Namba ya Simu na Password
        </div>
      `;
    }
  }

  // Endesha haraka na rudia mara chache kama ukurasa unachelewa kupakia
  sasishaLogoLogin();
  document.addEventListener("DOMContentLoaded", sasishaLogoLogin);
  setTimeout(sasishaLogoLogin, 300);
  setTimeout(sasishaLogoLogin, 1000);

  // === MABORESHO YAKO YA AWALI YA MESSENGER ===
  document.addEventListener("DOMContentLoaded", function () {
    const infoBanner = Array.from(document.querySelectorAll("div, p, span")).find(
      (el) => el.textContent.includes("Meseji mpya za mawakala na wauzaji")
    );
    if (infoBanner) {
      infoBanner.innerHTML = "ⓘ Meseji mpya zinaonekana hapa moja kwa moja.";
    }

    const buttons = document.querySelectorAll("button");
    buttons.forEach((btn) => {
      if (btn.textContent.trim() === "Tuma Meseji") {
        btn.style.backgroundColor = "#0f766e";
        btn.style.borderRadius = "12px";
        btn.addEventListener("click", function () {
          console.log("Maboresho ya kutuma meseji yamefanya kazi!");
        });
      }
    });
  });
})();
