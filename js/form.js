/* CGPA input/slider and English grade selects. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const state = App.state;
  const DEFAULT_SLIDER_VALUE = "2.50";

  function populateGradeSelect(select) {
    App.dom.clearChildren(select);
    select.appendChild(App.dom.el("option", { value: "", text: "Select grade (0)" }));
    App.data.gradeLetters.forEach(function (letter) {
      const text = letter + " (+" + App.data.pointsForGrade(letter) + ")";
      select.appendChild(App.dom.el("option", { value: letter, text: text }));
    });
  }

  function populateGradeSelects() {
    populateGradeSelect(refs.eng101Select);
    populateGradeSelect(refs.eng102Select);
  }

  /* Slider position for a typed CGPA, or null when the text is not a number. */
  function sliderValueFor(cgpaText) {
    const value = Number(cgpaText);
    if (cgpaText.trim() === "" || !Number.isFinite(value)) {
      return null;
    }
    return String(Math.max(0, Math.min(4, value)));
  }

  function syncFromState() {
    refs.cgpaInput.value = state.cgpa;
    refs.cgpaSlider.value = sliderValueFor(state.cgpa) ?? DEFAULT_SLIDER_VALUE;
    refs.eng101Select.value = state.eng101;
    refs.eng102Select.value = state.eng102;
  }

  /* True when the number input holds text the browser cannot parse. */
  function hasBadCgpaInput() {
    return Boolean(refs.cgpaInput.validity && refs.cgpaInput.validity.badInput);
  }

  function bindCgpaInput(onChange) {
    refs.cgpaInput.addEventListener("input", function () {
      state.cgpa = refs.cgpaInput.value;
      const sliderValue = sliderValueFor(state.cgpa);
      if (sliderValue !== null) {
        refs.cgpaSlider.value = sliderValue;
      }
      onChange();
    });
  }

  function bindCgpaSlider(onChange) {
    refs.cgpaSlider.addEventListener("input", function () {
      const value = Number(refs.cgpaSlider.value);
      const formatted = Number.isFinite(value) ? value.toFixed(2) : "";
      state.cgpa = formatted;
      refs.cgpaInput.value = formatted;
      onChange();
    });
  }

  function bindGradeSelect(select, field, onChange) {
    select.addEventListener("change", function () {
      state[field] = select.value;
      onChange();
    });
  }

  /* onChange() is called after any field updates the shared state. */
  function init(onChange) {
    refs.form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    bindCgpaInput(onChange);
    bindCgpaSlider(onChange);
    bindGradeSelect(refs.eng101Select, "eng101", onChange);
    bindGradeSelect(refs.eng102Select, "eng102", onChange);
  }

  App.form = {
    init: init,
    populateGradeSelects: populateGradeSelects,
    syncFromState: syncFromState,
    hasBadCgpaInput: hasBadCgpaInput
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
