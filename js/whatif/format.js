/* Pure formatting helpers for semesters, credits, scores, and program names. */
(function (App) {
  "use strict";

  const EMPTY = "—";
  const MINOR_WORDS = { and: true, of: true, in: true, for: true, the: true, to: true };
  const ORDINALS = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };

  function ordinalYear(year) {
    return (ORDINALS[year] || year + "th") + " year";
  }

  function semesterLabel(year, term) {
    return ordinalYear(year) + " " + term;
  }

  function semesterKey(year, term) {
    return year + "-" + term;
  }

  function parseSemesterKey(key) {
    const parts = String(key || "").split("-");
    const year = Number(parts[0]);
    const term = parts.slice(1).join("-");
    if (!Number.isFinite(year) || !term) return null;
    return { year: year, term: term };
  }

  function programLabel(rawName) {
    const text = String(rawName || "").trim();
    if (!text || text !== text.toUpperCase()) return text;
    return text.split(/\s+/).map(function (word, idx) {
      const lower = word.toLowerCase();
      if (idx > 0 && MINOR_WORDS[lower]) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    }).join(" ");
  }

  function courseHeadline(course) {
    return course.code ? course.code : course.name;
  }

  function formatNumber(value) {
    if (value == null || !Number.isFinite(value)) return EMPTY;
    return value.toFixed(2);
  }

  function formatCredits(credits) {
    if (credits == null) return "Non-credit";
    return credits + (credits === 1 ? " credit" : " credits");
  }

  function formatEcts(ects) {
    if (ects == null) return null;
    return ects + " ECTS";
  }

  function formatDelta(delta, suffix) {
    if (delta == null || !Number.isFinite(delta)) return EMPTY;
    if (Math.abs(delta) < 0.005) return "No change";
    const sign = delta > 0 ? "+" : "";
    return sign + delta.toFixed(2) + (suffix ? " " + suffix : "");
  }

  function pluralize(count, singular, plural) {
    return count + " " + (count === 1 ? singular : plural);
  }

  App.format = {
    EMPTY: EMPTY,
    ordinalYear: ordinalYear,
    semesterLabel: semesterLabel,
    semesterKey: semesterKey,
    parseSemesterKey: parseSemesterKey,
    programLabel: programLabel,
    courseHeadline: courseHeadline,
    number: formatNumber,
    credits: formatCredits,
    ects: formatEcts,
    delta: formatDelta,
    pluralize: pluralize
  };
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
