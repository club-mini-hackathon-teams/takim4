/* Element references for the page and tiny DOM-building helpers. */
(function (App) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  App.refs = {
    form: byId("erasmus-form"),
    clearBtn: byId("clear-btn"),
    deptCombobox: byId("dept-combobox"),
    deptInput: byId("dept-input"),
    deptClearBtn: byId("dept-clear-btn"),
    deptToggleBtn: byId("dept-toggle-btn"),
    deptListbox: byId("dept-listbox"),
    cgpaInput: byId("cgpa-input"),
    cgpaSlider: byId("cgpa-slider"),
    cgpaError: byId("cgpa-error"),
    eng101Select: byId("eng101-select"),
    eng102Select: byId("eng102-select"),

    scoreCard: document.querySelector(".score-card"),
    scoreTotal: byId("score-total"),
    scoreCap: byId("score-cap"),
    eligibilityBadge: byId("eligibility-badge"),
    ineligibleBanner: byId("ineligible-banner"),
    ptsGpa: byId("pts-gpa"),
    ptsEng101: byId("pts-eng101"),
    ptsEng101Grade: byId("pts-eng101-grade"),
    ptsEng102: byId("pts-eng102"),
    ptsEng102Grade: byId("pts-eng102-grade"),
    compGpa: byId("comp-gpa"),
    compEng: byId("comp-eng"),

    standingSubtitle: byId("standing-subtitle"),
    deptTotalChip: byId("dept-total-chip"),
    standingContent: byId("standing-content"),

    historyCard: byId("history-card"),
    historySubtitle: byId("history-subtitle"),
    historyContent: byId("history-content"),

    uniSubtitle: byId("uni-subtitle"),
    uniFilters: byId("uni-filters"),
    uniList: byId("uni-list")
  };

  function setAttributes(node, attrs) {
    Object.keys(attrs).forEach(function (name) {
      if (attrs[name] != null) {
        node.setAttribute(name, String(attrs[name]));
      }
    });
  }

  function isEventProp(key, val) {
    return key.indexOf("on") === 0 && typeof val === "function";
  }

  function applyProp(node, key, val) {
    if (key === "className") {
      node.className = val;
    } else if (key === "text") {
      node.textContent = String(val);
    } else if (key === "style" && typeof val === "object") {
      Object.assign(node.style, val);
    } else if (key === "attrs" && typeof val === "object") {
      setAttributes(node, val);
    } else if (isEventProp(key, val)) {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else {
      node[key] = val;
    }
  }

  function appendChild(node, child) {
    if (child == null) return;
    if (typeof child === "string" || typeof child === "number") {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }

  /*
   * el("li", { className, text, style, attrs, onClick, ...props }, [children])
   * Null props and children are skipped; strings/numbers become text nodes.
   */
  function el(tag, props, children) {
    const node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      if (props[key] != null) {
        applyProp(node, key, props[key]);
      }
    });
    (children || []).forEach(function (child) {
      appendChild(node, child);
    });
    return node;
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function emptyState(title, body) {
    return el("div", { className: "empty-state" }, [
      el("p", { className: "empty-state-title", text: title }),
      el("p", { className: "empty-state-body", text: body })
    ]);
  }

  App.dom = {
    el: el,
    clearChildren: clearChildren,
    emptyState: emptyState
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
