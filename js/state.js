/* The single mutable UI state object and its localStorage persistence. */
(function (App) {
  "use strict";

  const STORAGE_KEY = "bilplan.erasmus.v1";

  const DEFAULTS = {
    department: "",
    cgpa: "",
    eng101: "",
    eng102: "",
    uniFilter: "all"
  };

  /* Restored values must be strings that pass these checks; uniFilter is not persisted. */
  const PERSISTED_FIELDS = {
    department: function (value) {
      return App.data.hasDepartment(value);
    },
    cgpa: function () {
      return true;
    },
    eng101: isGradeOrEmpty,
    eng102: isGradeOrEmpty
  };

  const state = Object.assign({}, DEFAULTS);

  function isGradeOrEmpty(value) {
    return value === "" || App.data.isGrade(value);
  }

  function reset() {
    Object.assign(state, DEFAULTS);
  }

  function save() {
    const payload = {};
    Object.keys(PERSISTED_FIELDS).forEach(function (key) {
      payload[key] = state[key];
    });
    try {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage failures in restricted contexts.
    }
  }

  function restore(saved) {
    Object.keys(PERSISTED_FIELDS).forEach(function (key) {
      const value = saved[key];
      if (typeof value === "string" && PERSISTED_FIELDS[key](value)) {
        state[key] = value;
      }
    });
  }

  function load() {
    try {
      const raw = globalThis.localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && typeof saved === "object") {
        restore(saved);
      }
    } catch (_) {
      // Ignore malformed or inaccessible storage.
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
    load: load,
    save: save,
    clear: clear,
    reset: reset
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
