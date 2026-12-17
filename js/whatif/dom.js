/* Element references and textContent-safe DOM builders for whatif.html. */
(function (App) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  App.refs = {
    form: byId("whatif-form"),
    clearBtn: byId("clear-btn"),
    programSelect: byId("program-select"),
    semesterSelect: byId("semester-select"),
    cgpaInput: byId("cgpa-input"),
    cgpaSlider: byId("cgpa-slider"),
    cgpaError: byId("cgpa-error"),
    creditsInput: byId("credits-input"),
    creditsHint: byId("credits-hint"),
    creditsResetBtn: byId("credits-reset-btn"),
    creditsError: byId("credits-error"),
    eng101Select: byId("eng101-select"),
    eng102Select: byId("eng102-select"),

    coursesSection: byId("courses-section"),
    coursesSubtitle: byId("courses-subtitle"),
    coursesCountChip: byId("courses-count-chip"),
    coursesGrid: byId("courses-grid"),

    impactSection: byId("impact-section"),
    impactContent: byId("impact-content"),
    catalogFooterLink: byId("catalog-footer-link")
  };

  function setAttributes(node, attrs) {
    Object.keys(attrs).forEach(function (name) {
      if (attrs[name] != null) {
        node.setAttribute(name, String(attrs[name]));
      }
    });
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
    } else if (key.indexOf("on") === 0 && typeof val === "function") {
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

  function setFieldError(input, errorEl, message) {
    errorEl.textContent = message;
    errorEl.hidden = !message;
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  App.dom = {
    el: el,
    clearChildren: clearChildren,
    setFieldError: setFieldError
  };
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
