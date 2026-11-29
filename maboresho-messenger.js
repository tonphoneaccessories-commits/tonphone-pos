document.addEventListener("DOMContentLoaded", function () {
  // 1. Pata kontena kuu la sehemu ya Messenger
  const messengerContainer = document.querySelector(".messenger-container"); // Badilisha class/id kulingana na HTML yako

  // 2. Mfano: Kubadilisha maandishi ya taarifa (Banner)
  const infoBanner = Array.from(document.querySelectorAll("div, p, span")).find(
    (el) => el.textContent.includes("Meseji mpya za mawakala na wauzaji")
  );
  if (infoBanner) {
    infoBanner.innerHTML = "ⓘ Meseji mpya zinaonekana hapa moja kwa moja.";
  }

  // 3. Mfano: Kubadilisha muonekano (CSS) wa kitufe cha Tuma Meseji
  const buttons = document.querySelectorAll("button");
  buttons.forEach((btn) => {
    if (btn.textContent.trim() === "Tuma Meseji") {
      btn.style.backgroundColor = "#0f766e"; // Rangi mpya (mfano: kijani kibichi)
      btn.style.borderRadius = "12px";
      
      // Unaweza pia kuongeza tukio (event) jipya hapa
      btn.addEventListener("click", function (e) {
        console.log("Maboresho ya kutuma meseji yamefanya kazi!");
      });
    }
  });
});
