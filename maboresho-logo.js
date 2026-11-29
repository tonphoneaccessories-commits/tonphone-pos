// maboresho-logo.js - Inabadilisha muonekano wa Login Header automatic

(function () {
  // 1. Jina la picha yako iliyopo kwenye GitHub (angalia jina kamili la FB_IMG_... au icon-192.png)
  const LOGO_FILE = "FB_IMG_17956247063.jpg"; // Badilisha extension (.jpg / .png) iendane na faili lako kwenye GitHub

  function sasishaLogoYaLogin() {
    // Tafuta boksi la juu la login lenye maandishi ya TON PHONE au Ingia kwa Namba ya Simu
    const vipengele = document.querySelectorAll("div, header");
    let boksiLaLogo = null;

    for (let el of vipengele) {
      if (
        el.innerText &&
        el.innerText.includes("TON PHONE") &&
        el.innerText.includes("Ingia kwa Namba ya Simu") &&
        el.children.length <= 5
      ) {
        boksiLaLogo = el;
      }
    }

    // Kama boksi limepatikana, libadilishe lifanane na muundo wa picha ya pili
    if (boksiLaLogo && !boksiLaLogo.dataset.logoImebadilishwa) {
      boksiLaLogo.dataset.logoImebadilishwa = "ndio";

      boksiLaLogo.style.backgroundColor = "#0b0b0b";
      boksiLaLogo.style.borderLeft = "5px solid #f59e0b";
      boksiLaLogo.style.borderRadius = "10px";
      boksiLaLogo.style.padding = "16px";
      boksiLaLogo.style.marginBottom = "18px";
      boksiLaLogo.style.color = "#ffffff";
      boksiLaLogo.style.boxShadow = "0 4px 12px rgba(0,0,0,0.25)";

      boksiLaLogo.innerHTML = `
        <div style="display: flex; align-items: center; gap: 14px; text-align: left;">
          <img 
            src="${LOGO_FILE}" 
            alt="TON-PHONE & ACCESSORIES" 
            style="width: 56px; height: 56px; object-fit: contain; border-radius: 6px; flex-shrink: 0;"
            onerror="this.src='icon-192.png'"
          />
          <div>
            <div style="
              color: #f59e0b; 
              font-size: 11px; 
              font-weight: 700; 
              letter-spacing: 0.8px; 
              text-transform: uppercase;
            ">
              TON-PHONE & ACCESSORIES
            </div>
            <div style="
              color: #ffffff; 
              font-size: 15px; 
              font-weight: 800; 
              margin-top: 3px; 
              letter-spacing: 0.4px;
            ">
              MFUMO WA MAUZO & STOO
            </div>
          </div>
        </div>

        <hr style="border: 0; border-top: 1px solid #262626; margin: 12px 0;" />

        <div style="text-align: center; font-size: 13px; color: #e5e5e5; font-weight: 500;">
          Ingia kwa Namba ya Simu na Password
        </div>
      `;
    }
  }

  // Endesha mara tu ukurasa ukifunguka
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sasishaLogoYaLogin);
  } else {
    sasishaLogoYaLogin();
  }

  // Sikiliza mabadiliko yoyote kama React/JS inachora upya ukurasa
  const observer = new MutationObserver(sasishaLogoYaLogin);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
