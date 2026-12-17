/* Monthly Erasmus+ study grant lookup by Turkish country name.
 * Source: Bilkent outgoing Erasmus+ grant groups (600 / 450 EUR/month). */
(function (App) {
  "use strict";

  const GROUP_600 = [
    "Almanya",
    "Avusturya",
    "Belçika",
    "Çek Cumhuriyeti",
    "Çekya",
    "Danimarka",
    "Estonya",
    "Finlandiya",
    "Fransa",
    "Güney Kıbrıs Rum Yönetimi",
    "Hollanda",
    "İrlanda",
    "İspanya",
    "İsveç",
    "İtalya",
    "İzlanda",
    "Kıbrıs",
    "Kıbrıs Cumhuriyeti",
    "Letonya",
    "Lihtenştayn",
    "Lüksemburg",
    "Malta",
    "Norveç",
    "Portekiz",
    "Slovakya",
    "Slovenya",
    "Yunanistan"
  ];

  const GROUP_450 = [
    "Bulgaristan",
    "Hırvatistan",
    "Kuzey Makedonya",
    "Litvanya",
    "Macaristan",
    "Makedonya",
    "Polonya",
    "Romanya",
    "Sırbistan"
  ];

  const SPECIAL_GRANTS = {
    "Birleşik Krallık": { amount: null, label: "Limited grants" },
    "İsviçre": { amount: null, label: "No Erasmus+ grant" }
  };

  function normalizeCountry(name) {
    if (App.format && typeof App.format.normalizeTurkish === "function") {
      return App.format.normalizeTurkish(name);
    }
    return String(name || "")
      .replace(/İ/g, "i")
      .replace(/I/g, "i")
      .replace(/ı/g, "i")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function makeAmountGrant(amount) {
    return Object.freeze({
      amount: amount,
      label: "If funded: EUR " + amount + "/month"
    });
  }

  const GRANT_600 = makeAmountGrant(600);
  const GRANT_450 = makeAmountGrant(450);
  const lookup = new Map();

  GROUP_600.forEach(function (country) {
    lookup.set(normalizeCountry(country), GRANT_600);
  });

  GROUP_450.forEach(function (country) {
    lookup.set(normalizeCountry(country), GRANT_450);
  });

  Object.keys(SPECIAL_GRANTS).forEach(function (country) {
    lookup.set(normalizeCountry(country), Object.freeze(SPECIAL_GRANTS[country]));
  });

  /* Returns { amount, label } for a Turkish country string, or null if unknown. */
  function forCountry(country) {
    const key = normalizeCountry(country);
    if (!key) {
      return null;
    }
    return lookup.get(key) || null;
  }

  App.grants = {
    forCountry: forCountry
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
