// engine.js - HUSOMA MAFAILI YA NJE NA KUSAMBAZA KOTE KIAUTOMATIKI
function syncSystemLive() {
    // 1. Sambaza taarifa za config kwenye sehemu zenye 'data-config'
    document.querySelectorAll('[data-config]').forEach(element => {
        const key = element.getAttribute('data-config');
        if (SYSTEM_CONFIG[key] !== undefined) {
            element.textContent = SYSTEM_CONFIG[key];
        }
    });

    // 2. Badilisha rangi ya mfumo kiautomatiki
    if (SYSTEM_CONFIG.themeColor) {
        document.documentElement.style.setProperty('--main-color', SYSTEM_CONFIG.themeColor);
    }

    // 3. Jaza orodha ya bidhaa kwenye sehemu yenye id="product-list"
    const productContainer = document.getElementById('product-list');
    if (productContainer && typeof SYSTEM_PRODUCTS !== 'undefined') {
        productContainer.innerHTML = SYSTEM_PRODUCTS.map(item => `
            <div class="product-card">
                <h3>${item.name}</h3>
                <p>Bei: ${SYSTEM_CONFIG.currency} ${item.price.toLocaleString()}</p>
                <small>Zilizopo: ${item.stock}</small>
            </div>
        `).join('');
    }
}

// Endesha mfumo mara tu ukurasa unapofunguka
window.addEventListener('DOMContentLoaded', syncSystemLive);
