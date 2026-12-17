/* Pure text and number helpers shared by every view. */
(function (App) {
  "use strict";

  const MAX_SCORE = 102;
  const EMPTY = "—";
  const SAME_SCORE_EPSILON = 0.005;

  function normalizeTurkish(text) {
    return String(text || "")
      .replace(/İ/g, "i")
      .replace(/I/g, "i")
      .replace(/ı/g, "i")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function formatScore(value) {
    if (value == null || !Number.isFinite(value)) {
      return EMPTY;
    }
    return value.toFixed(2);
  }

  function isSameScore(a, b) {
    return Math.abs(a - b) < SAME_SCORE_EPSILON;
  }

  function formatRange(min, max) {
    if (min == null || max == null) {
      return EMPTY;
    }
    if (isSameScore(min, max)) {
      return formatScore(min);
    }
    return formatScore(min) + " – " + formatScore(max);
  }

  function scoreToPercent(score) {
    const clamped = Math.max(0, Math.min(MAX_SCORE, score));
    return (clamped / MAX_SCORE) * 100;
  }

  /* "CODE / Name" -> { code, name }; plain names get an empty code. */
  function splitUniversity(raw) {
    const text = String(raw || "").trim();
    const sep = text.indexOf(" / ");
    if (sep === -1) {
      return { code: "", name: text };
    }
    return {
      code: text.slice(0, sep).trim(),
      name: text.slice(sep + 3).trim()
    };
  }

  function pluralize(count, singular, plural) {
    return count + " " + (count === 1 ? singular : plural);
  }

  App.format = {
    EMPTY: EMPTY,
    normalizeTurkish: normalizeTurkish,
    score: formatScore,
    range: formatRange,
    isSameScore: isSameScore,
    scoreToPercent: scoreToPercent,
    splitUniversity: splitUniversity,
    pluralize: pluralize
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
