(function (root) {
  const GRADE_POINTS = {
    "A+": 26,
    A: 25,
    "A-": 22,
    "B+": 19,
    B: 15,
    "B-": 11,
    "C+": 6,
    C: 1,
    Other: 0
  };

  function computeScore(cgpa, eng101, eng102) {
    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 4) {
      throw new RangeError("CGPA must be a finite number from 0 to 4.");
    }
    const eligible = cgpa >= 2.5;
    const gpaPoints = eligible ? (100 / 3) * (cgpa - 2.5) : 0;
    const englishPoints = (GRADE_POINTS[eng101] ?? 0) + (GRADE_POINTS[eng102] ?? 0);
    const total = Math.round((gpaPoints + englishPoints + Number.EPSILON) * 100) / 100;
    return { eligible, gpaPoints, englishPoints, total };
  }

  function departments(rows) {
    return [...new Set(rows.map((row) => row.department))].sort((a, b) =>
      a.localeCompare(b, "tr")
    );
  }

  function summary(scores) {
    if (scores.length === 0) return { count: 0, min: null, median: null, max: null };
    const sorted = [...scores].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    const median = sorted.length % 2
      ? sorted[middle]
      : (sorted[middle - 1] + sorted[middle]) / 2;
    return { count: sorted.length, min: sorted[0], median, max: sorted[sorted.length - 1] };
  }

  function departmentStats(rows, dept) {
    const selected = rows.filter((row) => row.department === dept);
    return {
      count: selected.length,
      funded: summary(selected.filter((row) => row.result === "Kabul Hibeli").map((row) => row.score)),
      unfunded: summary(selected.filter((row) => row.result === "Kabul Hibesiz").map((row) => row.score))
    };
  }

  function universityResults(rows, dept, score) {
    const universities = new Map();
    for (const row of rows) {
      if (row.department !== dept) continue;
      if (!universities.has(row.university)) {
        universities.set(row.university, { university: row.university, country: row.country, scores: [], fundedScores: [] });
      }
      const group = universities.get(row.university);
      group.scores.push(row.score);
      if (row.result === "Kabul Hibeli") group.fundedScores.push(row.score);
    }

    const statusOrder = { funded: 0, placed: 1, below: 2 };
    return [...universities.values()].map((group) => {
      const min = Math.min(...group.scores);
      const max = Math.max(...group.scores);
      const fundedMin = group.fundedScores.length ? Math.min(...group.fundedScores) : null;
      const status = fundedMin !== null && score >= fundedMin
        ? "funded"
        : score >= min ? "placed" : "below";
      return {
        university: group.university,
        country: group.country,
        count: group.scores.length,
        fundedCount: group.fundedScores.length,
        unfundedCount: group.scores.length - group.fundedScores.length,
        min,
        max,
        fundedMin,
        status
      };
    }).sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || b.max - a.max);
  }

  const api = { GRADE_POINTS, computeScore, departments, departmentStats, universityResults };
  root.Erasmus = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
