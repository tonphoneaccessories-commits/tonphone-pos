// maboresho-logo.js - Inavuta jina kamili la picha ya FB_IMG automatic na kubadilisha Login Header

(function () {
  const REPO_API = "https://api.github.com/repos/tonphoneaccessories-commits/tonphone-pos/contents/";
  let urlYaPicha = "icon-192.png"; // Picha mbadala kama mtandao uko chini

  // 1. Tafuta jina kamili la faili linaloanza na FB_IMG_17956247063 kwenye GitHub automatic
  async function pataLinkKamiliYaLogo() {
    try {
      const majibu = await fetch(REPO_API);
      if (majibu.ok) {
        const mafaili = await majibu.json();
        const failiLaLogo = mafaili.find((f) => f.name.startsWith("FB_IMG_17956247063"));
        if (failiLaLogo) {
          urlYaPicha = failiLaLogo.name;
          const imgEl = document.getElementById("tonphone-dynamic-logo");
          if (imgEl) {
            imgEl.src = urlYaPicha;
          }
        }
      }
    } catch (e) {
      // Kama kuna shida ya mtandao, itaendelea kutumia icon-192.png
    }
  }

  // 2. Badilisha muonekano wa boksi la Login
  function sasishaLogoYaLogin() {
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
            id="tonphone-dynamic-logo"
            src="${urlYaPicha}" 
            alt="TON-PHONE & ACCESSORIES" 
            style="width: 56px; height: 56px; object-fit: contain; border-radius: 6px; flex-shrink: 0;"
            onerror="this.onerror=null; this.src='icon-192.png';"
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

  pataLinkKamiliYaLogo();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sasishaLogoYaLogin);
  } else {
    sasishaLogoYaLogin();
  }

  const observer = new MutationObserver(sasishaLogoYaLogin);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
