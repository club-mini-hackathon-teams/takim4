/* Entry point: wires state, inputs and views together. */
(function (App) {
  "use strict";

  // data.js bails out when the Erasmus core (js/erasmus.js) is unavailable.
  if (!App.data) {
    return;
  }

  const state = App.state;

  function renderAll() {
    const scoreState = App.score.evaluate(state, App.form.hasBadCgpaInput());
    App.score.render(scoreState);
    App.standing.render(scoreState);
    App.history.render(scoreState);
    App.universities.render(scoreState);
  }

  function saveAndRender() {
    App.store.save();
    renderAll();
  }

  function setDepartment(value) {
    state.department = value;
    state.uniFilter = "all";
    saveAndRender();
  }

  function syncControls() {
    App.combobox.showSelectedLabel();
    App.form.syncFromState();
  }

  function resetAll() {
    App.store.reset();
    App.store.clear();
    App.combobox.close(false);
    syncControls();
    renderAll();
    App.refs.deptInput.focus();
  }

  App.form.populateGradeSelects();
  App.store.load();
  syncControls();
  App.combobox.init(setDepartment);
  App.form.init(saveAndRender);
  App.refs.clearBtn.addEventListener("click", resetAll);
  renderAll();
})(globalThis.BilPlan = globalThis.BilPlan || {});
