const assert = require("node:assert").strict;
const Erasmus = require("../js/erasmus.js");
const { GRADE_POINTS, computeScore, departments, departmentStats, universityResults } = Erasmus;

assert.deepEqual(Object.entries(GRADE_POINTS), [
  ["A+", 26], ["A", 25], ["A-", 22], ["B+", 19], ["B", 15],
  ["B-", 11], ["C+", 6], ["C", 1], ["Other", 0]
]);

assert.deepEqual(computeScore(2.49, "A+", "A+"), {
  eligible: false, gpaPoints: 0, englishPoints: 52, total: 52
});
assert.deepEqual(computeScore(2.5, "B", "C"), {
  eligible: true, gpaPoints: 0, englishPoints: 16, total: 16
});
const max = computeScore(4, "A+", "A+");
assert.equal(max.eligible, true);
assert.equal(max.gpaPoints, 50);
assert.equal(max.englishPoints, 52);
assert.equal(max.total, 102);
assert.equal(computeScore(3.1234, "A", "Other").total, 45.78);
for (const invalid of [-0.01, 4.01, NaN, Infinity, -Infinity, "3.5"]) {
  assert.throws(() => computeScore(invalid, "A", "A"), RangeError);
}

const rows = [
  { department: "Z", university: "Uni A", country: "X", result: "Kabul Hibeli", score: 70 },
  { department: "Z", university: "Uni A", country: "X", result: "Kabul Hibeli", score: 80 },
  { department: "Z", university: "Uni A", country: "X", result: "Kabul Hibesiz", score: 60 },
  { department: "Z", university: "Uni B", country: "Y", result: "Kabul Hibesiz", score: 50 },
  { department: "Z", university: "Uni C", country: "Y", result: "Kabul Hibesiz", score: 45 },
  { department: "A", university: "Other", country: "Y", result: "Kabul Hibeli", score: 99 }
];
assert.deepEqual(departments(rows), ["A", "Z"]);
assert.deepEqual(departmentStats(rows, "Z"), {
  count: 5,
  funded: { count: 2, min: 70, median: 75, max: 80 },
  unfunded: { count: 3, min: 45, median: 50, max: 60 }
});
assert.deepEqual(departmentStats(rows, "Missing"), {
  count: 0,
  funded: { count: 0, min: null, median: null, max: null },
  unfunded: { count: 0, min: null, median: null, max: null }
});
const results = universityResults(rows, "Z", 70);
assert.deepEqual(results.map(({ university, status }) => [university, status]), [
  ["Uni A", "funded"], ["Uni B", "placed"], ["Uni C", "placed"]
]);
assert.deepEqual(results[0], {
  university: "Uni A", country: "X", count: 3, fundedCount: 2,
  unfundedCount: 1, min: 60, max: 80, fundedMin: 70, status: "funded"
});
assert.equal(universityResults(rows, "Z", 40).find((row) => row.university === "Uni C").status, "below");

require("../data/placements.js");
const placements = globalThis.PLACEMENTS;
assert.equal(placements.length, 435);
assert.ok(departments(placements).length > 1);
assert.ok(departmentStats(placements, placements[0].department).count > 0);
assert.ok(universityResults(placements, placements[0].department, 50).length > 0);
console.log("Erasmus checks passed.");
