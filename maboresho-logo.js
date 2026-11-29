// maboresho-logo.js - Inabadilisha picha/header ya Login automatic bila kugusa index.html

(function () {
  const REPO_API = "https://api.github.com/repos/tonphoneaccessories-commits/tonphone-pos/contents/";
  let urlYaPicha = "icon-192.png";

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
      // Kama mtandao uko chini, itaendelea kutumia icon-192.png
    }
  }

  // 2. Badilisha kichwa cha Login (kinachokamata picha ya zamani juu ya fomu ya simu)
  function sasishaLogoYaLogin() {
    if (document.getElementById("tonphone-new-header")) return;

    // Tafuta kisanduku cha kuingiza namba ya simu ili kupata kadi ya Login
    const inputSimu = document.querySelector('input[placeholder*="071"], input[type="tel"], input[type="text"]');
    if (!inputSimu) return;

    // Panda juu kwenye kadi nzima ya Login
    let kadiYaLogin = inputSimu.closest("form");
    if (!kadiYaLogin) {
      let mzazi = inputSimu.parentElement;
      while (mzazi && mzazi !== document.body) {
        if (mzazi.querySelector("img")) {
          kadiYaLogin = mzazi;
          break;
        }
        mzazi = mzazi.parentElement;
      }
    }

    if (!kadiYaLogin) return;

    // Tafuta picha ya zamani ya login iliyopo ndani ya kadi hiyo
    const pichaYaZamani = kadiYaLogin.querySelector("img");
    if (!pichaYaZamani) return;

    const lengwa = pichaYaZamani.parentElement && pichaYaZamani.parentElement.children.length === 1
      ? pichaYaZamani.parentElement
      : pichaYaZamani;

    const headerMpya = document.createElement("div");
    headerMpya.id = "tonphone-new-header";
    headerMpya.style.cssText = `
      background-color: #0b0b0b;
      border-left: 5px solid #f59e0b;
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 18px;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(0,0,0,0.25);
    `;

    headerMpya.innerHTML = `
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

    lengwa.replaceWith(headerMpya);
  }

  pataLinkKamiliYaLogo();
  sasishaLogoYaLogin();
  setInterval(sasishaLogoYaLogin, 300);
})();
