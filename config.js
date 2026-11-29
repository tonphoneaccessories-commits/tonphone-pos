// config.js - REKEBISHA HAPA TU (Usiguse index.html)
const SYSTEM_CONFIG = {
    storeName: "Tonphone Accessories",
    phone: "+255 700 000 000",
    currency: "TZS",
    taxRate: 0.18, // 18% VAT
    announcement: "Karibu! Punguzo la 10% kwa bidhaa zote leo.",
    themeColor: "#0056b3",
    allowDiscounts: true
};

// Vuta maboresho-logo.js automatic na kutuma signal kwenye index.html
(function () {
    const scriptLogo = document.createElement("script");
    scriptLogo.src = "maboresho-logo.js?v=" + new Date().getTime();
    document.head.appendChild(scriptLogo);
})();
