/* Read-only access to placement data, departments and grades (wraps Erasmus). */
(function (App) {
  "use strict";

  const Erasmus = globalThis.Erasmus;
  if (!Erasmus) {
    return;
  }

  const rows = Array.isArray(globalThis.PLACEMENTS) ? globalThis.PLACEMENTS : [];
  const gradePoints = Erasmus.GRADE_POINTS || {};
  const catalog = Erasmus.departments(rows).map(toCatalogEntry);
  const catalogByValue = new Map(
    catalog.map(function (entry) {
      return [entry.value, entry];
    })
  );

  function toCatalogEntry(rawName) {
    const label = rawName.trim();
    return {
      value: rawName,
      label: label,
      searchKey: App.format.normalizeTurkish(label),
      count: Erasmus.departmentStats(rows, rawName).count
    };
  }

  function hasDepartment(value) {
    return catalogByValue.has(value);
  }

  /* Display label for a stored department value ("" when none is selected). */
  function departmentLabel(value) {
    const entry = catalogByValue.get(value);
    return entry ? entry.label : value.trim();
  }

  /* Turkish/ASCII-insensitive substring search; an empty query returns all. */
  function searchDepartments(query) {
    const needle = App.format.normalizeTurkish(query);
    if (!needle) {
      return catalog.slice();
    }
    return catalog.filter(function (entry) {
      return entry.searchKey.indexOf(needle) !== -1;
    });
  }

  function isGrade(letter) {
    return Object.prototype.hasOwnProperty.call(gradePoints, letter);
  }

  function pointsForGrade(letter) {
    return letter && isGrade(letter) ? gradePoints[letter] : 0;
  }

  App.data = {
    gradeLetters: Object.keys(gradePoints),
    isGrade: isGrade,
    pointsForGrade: pointsForGrade,
    hasDepartment: hasDepartment,
    departmentLabel: departmentLabel,
    searchDepartments: searchDepartments,
    computeScore: Erasmus.computeScore,
    departmentStats: function (department) {
      return Erasmus.departmentStats(rows, department);
    },
    universityResults: function (department, score) {
      return Erasmus.universityResults(rows, department, score);
    }
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
