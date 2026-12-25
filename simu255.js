/* TON PHONE: kila sehemu ya namba ya simu inaanza na bendera ya Tanzania na +255.
   Mtumiaji anaona tarakimu 9; msimbo wa app unaendelea kusoma 07XXXXXXXX / 06XXXXXXXX kama zamani. */
(function () {
  if (window.TON_255) return; window.TON_255 = true;
  /* Hakuna kisanduku: bendera + "+255" vinakaa ndani ya sehemu yenyewe, kwa rangi na ukubwa uleule wa namba. */
  var BENDERA = '<clipPath id="c"><circle cx="11" cy="16" r="9.5"/></clipPath><g clip-path="url(#c)">' +
    '<path d="M1 6h20L1 26z" fill="#1eb53a"/><path d="M21 6v20H1z" fill="#00a3dd"/>' +
    '<path d="M0 27L22 5" stroke="#fcd116" stroke-width="8"/><path d="M0 27L22 5" stroke="#000" stroke-width="5"/></g>' +
    '<circle cx="11" cy="16" r="10.2" fill="none" stroke="#fea005" stroke-width="1.4"/>';   /* duara la machungwa la logo */
  var kipimo = document.createElement("canvas").getContext("2d");
  function chora(el) {
    var c = window.getComputedStyle(el), size = parseFloat(c.fontSize) || 16;
    kipimo.font = size + "px Arial";
    var w = Math.ceil(28 + kipimo.measureText("+255").width), key = c.color + "|" + size;
    if (el.ton255key === key) return; el.ton255key = key;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="32">' + BENDERA +
      '<text x="' + w + '" y="16" dy="0.35em" text-anchor="end" font-family="Arial,sans-serif" font-size="' + size + '" fill="' + c.color + '">+255</text></svg>';
    var s = el.style;
    s.setProperty("background-image", 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', "important");
    s.setProperty("background-repeat", "no-repeat", "important");
    s.setProperty("background-position", "12px center", "important");
    s.setProperty("background-size", w + "px 32px", "important");
    s.setProperty("padding-left", Math.round(12 + w + size * 0.3) + "px", "important");
  }
  var SEL = 'input[type="tel"]:not([autocomplete="one-time-code"]):not([maxlength="6"])';
  var NATIVE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");

  /* 0712..., 255712..., +255 712... zote zinakuwa 712... */
  function tisa(v) {
    var d = String(v == null ? "" : v).replace(/\D/g, "");
    return d.replace(/^0+/, "").replace(/^255/, "").replace(/^0+/, "").slice(0, 9);
  }
  function safisha(el) {
    var now = NATIVE.get.call(el), clean = tisa(now);
    if (now !== clean) NATIVE.set.call(el, clean);
  }
  function weka(el) {
    if (el.ton255) return; el.ton255 = true;
    el.removeAttribute("maxlength");   /* ili namba iliyobandikwa na +255 isikatwe */
    el.setAttribute("inputmode", "numeric");
    el.setAttribute("placeholder", "712 345 678");
    safisha(el);
    Object.defineProperty(el, "value", {
      configurable: true,
      get: function () { var d = tisa(NATIVE.get.call(el)); return d ? "0" + d : ""; },
      set: function (v) { NATIVE.set.call(el, tisa(v)); }
    });
    chora(el);
    /* rangi za ukurasa zinaweza kubadilika baadaye: chora upya sehemu inapoonekana */
    if (window.IntersectionObserver) new IntersectionObserver(function () { chora(el); }).observe(el);
  }
  function tafuta(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(SEL)) weka(node);
    Array.prototype.forEach.call(node.querySelectorAll(SEL), weka);
  }
  document.addEventListener("input", function (e) { if (e.target.ton255) safisha(e.target); }, true);
  document.addEventListener("focusin", function (e) { if (e.target.ton255) chora(e.target); }, true);
  window.addEventListener("load", function () { Array.prototype.forEach.call(document.querySelectorAll(SEL), chora); });
  new MutationObserver(function (list) {
    list.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, tafuta); });
  }).observe(document, { childList: true, subtree: true });
  if (document.documentElement) tafuta(document.documentElement);
})();
