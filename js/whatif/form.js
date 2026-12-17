/* Academic profile form: selects, CGPA slider, credits prefill, and validation. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const dom = App.dom;
  const fmt = App.format;
  const state = App.state;
  const store = App.store;
  const DEFAULT_SLIDER = "2.50";

  function populatePrograms() {
    dom.clearChildren(refs.programSelect);
    store.getCurricula().forEach(function (curr) {
      refs.programSelect.appendChild(dom.el("option", {
        value: curr.id,
        text: fmt.programLabel(curr.name)
      }));
    });
  }

  function populateSemesters(curriculum) {
    dom.clearChildren(refs.semesterSelect);
    if (!curriculum || !Array.isArray(curriculum.semesters)) return;
    curriculum.semesters.forEach(function (sem) {
      refs.semesterSelect.appendChild(dom.el("option", {
        value: fmt.semesterKey(sem.year, sem.term),
        text: fmt.semesterLabel(sem.year, sem.term)
      }));
    });
  }

  function populateGradeSelect(select) {
    dom.clearChildren(select);
    select.appendChild(dom.el("option", { value: "", text: "Select grade" }));
    store.gradeLetters().forEach(function (letter) {
      const label = letter + " (+" + store.pointsForGrade(letter) + ")";
      select.appendChild(dom.el("option", { value: letter, text: label }));
    });
  }

  function populateStaticSelects() {
    populatePrograms();
    populateGradeSelect(refs.eng101Select);
    populateGradeSelect(refs.eng102Select);
  }

  function sliderValueFor(cgpaText) {
    const num = Number(cgpaText);
    if (cgpaText.trim() === "" || !Number.isFinite(num)) return null;
    return String(Math.max(0, Math.min(4, num)));
  }

  function renderCreditsHint(curriculum) {
    const parsed = fmt.parseSemesterKey(state.semesterKey);
    const est = store.estimateCreditsBefore(curriculum, state.semesterKey);
    const semText = parsed ? fmt.semesterLabel(parsed.year, parsed.term) : "this semester";
    refs.creditsHint.textContent =
      "Prefilled from curriculum before " + semText + " (" + est + " cr). Edit if yours differs.";
    const differs = state.gradedCredits.trim() !== String(est);
    refs.creditsResetBtn.hidden = !differs;
    refs.creditsResetBtn.textContent = "Use " + est + " cr";
  }

  function syncFromState() {
    const curriculum = store.findCurriculum(state.programId);
    populateSemesters(curriculum);
    refs.programSelect.value = state.programId;
    refs.semesterSelect.value = state.semesterKey;
    refs.cgpaInput.value = state.cgpa;
    refs.cgpaSlider.value = sliderValueFor(state.cgpa) ?? DEFAULT_SLIDER;
    refs.creditsInput.value = state.gradedCredits;
    refs.eng101Select.value = state.eng101;
    refs.eng102Select.value = state.eng102;
    renderCreditsHint(curriculum);
  }

  function hasBadInput(input) {
    return Boolean(input.validity && input.validity.badInput);
  }

  function parseCgpa() {
    const raw = state.cgpa.trim();
    if (hasBadInput(refs.cgpaInput)) {
      return { value: null, empty: false, error: "Enter a valid CGPA between 0.00 and 4.00." };
    }
    if (raw === "") return { value: null, empty: true, error: "" };
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > 4) {
      return { value: null, empty: false, error: "CGPA must be between 0.00 and 4.00." };
    }
    if (Math.round(num * 100) / 100 !== num) {
      return { value: null, empty: false, error: "Use at most two decimal places for CGPA." };
    }
    return { value: num, empty: false, error: "" };
  }

  function parseCredits() {
    const raw = state.gradedCredits.trim();
    if (hasBadInput(refs.creditsInput)) {
      return { value: null, empty: false, error: "Enter a non-negative number of credits." };
    }
    if (raw === "") {
      return { value: null, empty: true, error: "Enter your graded credits so far (0 or more)." };
    }
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 0 || num > 300) {
      return { value: null, empty: false, error: "Enter a whole number of credits from 0 to 300." };
    }
    return { value: num, empty: false, error: "" };
  }

  function validateProfile() {
    const cgpa = parseCgpa();
    const credits = parseCredits();
    dom.setFieldError(refs.cgpaInput, refs.cgpaError, cgpa.error);
    dom.setFieldError(refs.creditsInput, refs.creditsError, credits.error);
    return {
      cgpa: cgpa.value,
      cgpaEmpty: cgpa.empty,
      cgpaValid: cgpa.value !== null,
      gradedCredits: credits.value,
      creditsValid: credits.value !== null,
      eng101: state.eng101,
      eng102: state.eng102
    };
  }

  function applySemesterPrefill(curriculum) {
    if (!state.creditsCustom) {
      state.gradedCredits = String(store.estimateCreditsBefore(curriculum, state.semesterKey));
    }
  }

  function bindProgramAndSemester(onChange) {
    refs.programSelect.addEventListener("change", function () {
      state.programId = refs.programSelect.value;
      state.creditsCustom = false;
      const curriculum = store.findCurriculum(state.programId);
      state.semesterKey = store.defaultSemesterKey(curriculum);
      state.selectedCourseIndex = null;
      applySemesterPrefill(curriculum);
      syncFromState();
      onChange();
    });

    refs.semesterSelect.addEventListener("change", function () {
      state.semesterKey = refs.semesterSelect.value;
      state.selectedCourseIndex = null;
      const curriculum = store.findCurriculum(state.programId);
      applySemesterPrefill(curriculum);
      syncFromState();
      onChange();
    });
  }

  function bindNumericAndGrades(onChange) {
    refs.cgpaInput.addEventListener("input", function () {
      state.cgpa = refs.cgpaInput.value;
      const sliderVal = sliderValueFor(state.cgpa);
      if (sliderVal !== null) refs.cgpaSlider.value = sliderVal;
      onChange();
    });

    refs.cgpaSlider.addEventListener("input", function () {
      const val = Number(refs.cgpaSlider.value);
      const formatted = Number.isFinite(val) ? val.toFixed(2) : "";
      state.cgpa = formatted;
      refs.cgpaInput.value = formatted;
      onChange();
    });

    refs.creditsInput.addEventListener("input", function () {
      state.gradedCredits = refs.creditsInput.value;
      const curriculum = store.findCurriculum(state.programId);
      const est = String(store.estimateCreditsBefore(curriculum, state.semesterKey));
      state.creditsCustom = state.gradedCredits.trim() !== est;
      renderCreditsHint(curriculum);
      onChange();
    });

    refs.creditsResetBtn.addEventListener("click", function () {
      const curriculum = store.findCurriculum(state.programId);
      state.creditsCustom = false;
      state.gradedCredits = String(store.estimateCreditsBefore(curriculum, state.semesterKey));
      refs.creditsInput.value = state.gradedCredits;
      renderCreditsHint(curriculum);
      onChange();
    });

    refs.eng101Select.addEventListener("change", function () {
      state.eng101 = refs.eng101Select.value;
      onChange();
    });

    refs.eng102Select.addEventListener("change", function () {
      state.eng102 = refs.eng102Select.value;
      onChange();
    });
  }

  function init(onChange) {
    refs.form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    bindProgramAndSemester(onChange);
    bindNumericAndGrades(onChange);
  }

  App.form = {
    populateStaticSelects: populateStaticSelects,
    syncFromState: syncFromState,
    validateProfile: validateProfile,
    init: init
  };
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
