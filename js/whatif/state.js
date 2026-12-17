/* Curriculum lookup, mutable UI state, and localStorage persistence. */
(function (App) {
  "use strict";

  const STORAGE_KEY = "bilplan.whatif.v1";
  const PREFERRED_SEMESTER = "2-Autumn";

  const state = {
    programId: "",
    semesterKey: "",
    cgpa: "",
    gradedCredits: "",
    creditsCustom: false,
    eng101: "",
    eng102: "",
    selectedCourseIndex: null
  };

  function getCurricula() {
    return Array.isArray(globalThis.CURRICULA) ? globalThis.CURRICULA : [];
  }

  function findCurriculum(id) {
    const list = getCurricula();
    return list.find(function (c) { return c.id === id; }) || list[0] || null;
  }

  function hasSemester(curriculum, key) {
    if (!curriculum || !Array.isArray(curriculum.semesters)) return false;
    return curriculum.semesters.some(function (sem) {
      return App.format.semesterKey(sem.year, sem.term) === key;
    });
  }

  function defaultSemesterKey(curriculum) {
    if (!curriculum || !Array.isArray(curriculum.semesters) || !curriculum.semesters.length) {
      return "";
    }
    if (hasSemester(curriculum, PREFERRED_SEMESTER)) return PREFERRED_SEMESTER;
    const first = curriculum.semesters[0];
    return App.format.semesterKey(first.year, first.term);
  }

  function gradeLetters() {
    const table = globalThis.Erasmus && globalThis.Erasmus.GRADE_POINTS;
    return table ? Object.keys(table) : [];
  }

  function isValidGrade(value) {
    return value === "" || gradeLetters().indexOf(value) !== -1;
  }

  function pointsForGrade(letter) {
    const table = globalThis.Erasmus && globalThis.Erasmus.GRADE_POINTS;
    return (table && table[letter]) || 0;
  }

  function estimateCreditsBefore(curriculum, key) {
    const parsed = App.format.parseSemesterKey(key);
    if (!curriculum || !parsed || !globalThis.WhatIf) return 0;
    return globalThis.WhatIf.creditsBefore(curriculum, parsed.year, parsed.term);
  }

  function currentCourses() {
    const curriculum = findCurriculum(state.programId);
    const parsed = App.format.parseSemesterKey(state.semesterKey);
    if (!curriculum || !parsed || !globalThis.WhatIf) return [];
    return globalThis.WhatIf.coursesIn(curriculum, parsed.year, parsed.term);
  }

  function applyDefaults() {
    const curriculum = findCurriculum("");
    state.programId = curriculum ? curriculum.id : "";
    state.semesterKey = defaultSemesterKey(curriculum);
    state.cgpa = "";
    state.creditsCustom = false;
    state.gradedCredits = String(estimateCreditsBefore(curriculum, state.semesterKey));
    state.eng101 = "";
    state.eng102 = "";
    state.selectedCourseIndex = null;
  }

  function restoreFields(saved) {
    const curriculum = findCurriculum(saved.programId);
    state.programId = curriculum ? curriculum.id : "";
    const sameProgram = curriculum && curriculum.id === saved.programId;
    const sameSemester = sameProgram && hasSemester(curriculum, saved.semesterKey);
    state.semesterKey = sameSemester
      ? saved.semesterKey
      : defaultSemesterKey(curriculum);
    if (typeof saved.cgpa === "string") state.cgpa = saved.cgpa;
    if (typeof saved.eng101 === "string" && isValidGrade(saved.eng101)) state.eng101 = saved.eng101;
    if (typeof saved.eng102 === "string" && isValidGrade(saved.eng102)) state.eng102 = saved.eng102;

    const estimated = String(estimateCreditsBefore(curriculum, state.semesterKey));
    state.creditsCustom = Boolean(sameProgram && saved.creditsCustom === true);
    state.gradedCredits = state.creditsCustom && typeof saved.gradedCredits === "string"
      ? saved.gradedCredits
      : estimated;

    const courses = currentCourses();
    const idx = saved.selectedCourseIndex;
    state.selectedCourseIndex = sameSemester && Number.isInteger(idx) && idx >= 0 && idx < courses.length
      ? idx
      : null;
  }

  function load() {
    applyDefaults();
    try {
      const raw = globalThis.localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && typeof saved === "object") restoreFields(saved);
    } catch (_) {
      // Ignore storage failures in restricted contexts.
    }
  }

  function save() {
    try {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage failures in restricted contexts.
    }
  }

  function clear() {
    try {
      globalThis.localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Ignore storage failures.
    }
  }

  App.state = state;
  App.store = {
    getCurricula: getCurricula,
    findCurriculum: findCurriculum,
    defaultSemesterKey: defaultSemesterKey,
    gradeLetters: gradeLetters,
    pointsForGrade: pointsForGrade,
    estimateCreditsBefore: estimateCreditsBefore,
    currentCourses: currentCourses,
    reset: applyDefaults,
    load: load,
    save: save,
    clear: clear
  };
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
