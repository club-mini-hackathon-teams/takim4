/* Entry point: wires state, profile inputs, semester courses, and impact report. */
(function (App) {
  "use strict";

  if (!globalThis.WhatIf || !globalThis.Erasmus || !Array.isArray(globalThis.CURRICULA)) {
    return;
  }

  const state = App.state;
  const store = App.store;
  const refs = App.refs;

  function syncFooterCatalog(curriculum) {
    if (refs.catalogFooterLink && curriculum && /^https?:\/\//i.test(curriculum.url || "")) {
      refs.catalogFooterLink.href = curriculum.url;
    }
  }

  function renderAll() {
    const curriculum = store.findCurriculum(state.programId);
    const courses = store.currentCourses();
    const profile = App.form.validateProfile();

    if (state.selectedCourseIndex !== null && !courses[state.selectedCourseIndex]) {
      state.selectedCourseIndex = null;
    }

    syncFooterCatalog(curriculum);
    App.courses.render(curriculum, state.semesterKey, courses, state.selectedCourseIndex, selectCourse);

    const selected = state.selectedCourseIndex !== null ? courses[state.selectedCourseIndex] : null;
    const result = selected
      ? App.evaluate(curriculum, state.semesterKey, selected, profile)
      : null;
    App.impact.render(result, clearSelection);
  }

  function saveAndRender() {
    store.save();
    renderAll();
  }

  function scrollImpactIntoView() {
    if (!refs.impactSection || typeof refs.impactSection.scrollIntoView !== "function") return;
    const rect = refs.impactSection.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.65 || rect.top < 0) {
      const reduced = globalThis.matchMedia && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
      refs.impactSection.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    }
  }

  function selectCourse(index) {
    state.selectedCourseIndex = index;
    saveAndRender();
    refs.impactSection.focus({ preventScroll: true });
    scrollImpactIntoView();
  }

  function clearSelection() {
    const index = state.selectedCourseIndex;
    state.selectedCourseIndex = null;
    saveAndRender();
    const course = refs.coursesGrid.children[index];
    if (course) course.focus();
  }

  function resetAll() {
    store.reset();
    store.clear();
    App.form.syncFromState();
    renderAll();
    refs.cgpaInput.focus();
  }

  App.form.populateStaticSelects();
  store.load();
  App.form.syncFromState();
  App.form.init(saveAndRender);
  refs.clearBtn.addEventListener("click", resetAll);
  renderAll();
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
