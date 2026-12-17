/* Searchable, keyboard-accessible department combobox (ARIA 1.2 pattern). */
(function (App) {
  "use strict";

  const refs = App.refs;
  const el = App.dom.el;

  const combo = {
    open: false,
    filtered: [],
    activeIndex: -1
  };

  let notifyChange = function () {};

  const KEY_HANDLERS = {
    ArrowDown: function () {
      return moveActive(1);
    },
    ArrowUp: function () {
      return moveActive(-1);
    },
    Home: function () {
      return jumpTo(0);
    },
    End: function () {
      return jumpTo(combo.filtered.length - 1);
    },
    Enter: chooseActive,
    Escape: function () {
      if (!combo.open) return false;
      close(true);
      return true;
    }
  };

  // --- Rendering ---

  function updateClearVisibility() {
    refs.deptClearBtn.hidden = refs.deptInput.value.trim() === "";
  }

  function showSelectedLabel() {
    refs.deptInput.value = App.data.departmentLabel(App.state.department);
    updateClearVisibility();
  }

  function buildEmptyOption() {
    return el("li", {
      className: "combo-empty",
      text: "No matching department found.",
      attrs: { role: "option", "aria-disabled": "true" }
    });
  }

  function buildOption(item, index) {
    return el(
      "li",
      {
        id: "dept-opt-" + index,
        className: "combo-option",
        attrs: {
          role: "option",
          "aria-selected": item.value === App.state.department ? "true" : "false"
        },
        onMouseDown: function (event) {
          event.preventDefault();
        },
        onClick: function () {
          select(item.value);
        },
        onMouseEnter: function () {
          setActive(index);
        }
      },
      [
        el("span", { className: "combo-option-name", text: item.label }),
        el("span", {
          className: "combo-option-count",
          text: item.count,
          attrs: { title: item.count + " accepted placements in 2026–2027" }
        })
      ]
    );
  }

  function renderList() {
    App.dom.clearChildren(refs.deptListbox);
    if (combo.filtered.length === 0) {
      refs.deptListbox.appendChild(buildEmptyOption());
      refs.deptInput.removeAttribute("aria-activedescendant");
      return;
    }
    combo.filtered.forEach(function (item, index) {
      refs.deptListbox.appendChild(buildOption(item, index));
    });
    updateActiveOption();
  }

  function updateActiveOption() {
    const options = refs.deptListbox.querySelectorAll(".combo-option");
    options.forEach(function (option, index) {
      const isActive = index === combo.activeIndex;
      option.classList.toggle("is-active", isActive);
      if (isActive) {
        refs.deptInput.setAttribute("aria-activedescendant", option.id);
        option.scrollIntoView({ block: "nearest" });
      }
    });
    if (combo.activeIndex < 0 || combo.activeIndex >= options.length) {
      refs.deptInput.removeAttribute("aria-activedescendant");
    }
  }

  // --- Open / close / select ---

  function initialActiveIndex() {
    const selectedIndex = combo.filtered.findIndex(function (item) {
      return item.value === App.state.department;
    });
    if (selectedIndex >= 0) return selectedIndex;
    return combo.filtered.length > 0 ? 0 : -1;
  }

  function open(showAll) {
    combo.open = true;
    combo.filtered = App.data.searchDepartments(showAll ? "" : refs.deptInput.value);
    combo.activeIndex = initialActiveIndex();
    renderList();
    refs.deptListbox.hidden = false;
    refs.deptInput.setAttribute("aria-expanded", "true");
  }

  /* restoreLabel: put the selected department's label back into the input. */
  function close(restoreLabel) {
    if (!combo.open && !restoreLabel) return;
    combo.open = false;
    combo.activeIndex = -1;
    refs.deptListbox.hidden = true;
    refs.deptInput.setAttribute("aria-expanded", "false");
    refs.deptInput.removeAttribute("aria-activedescendant");
    if (restoreLabel) {
      showSelectedLabel();
    }
  }

  function select(value) {
    notifyChange(value);
    showSelectedLabel();
    close(false);
  }

  // --- Keyboard navigation (handlers return true when the key was consumed) ---

  function setActive(index) {
    combo.activeIndex = index;
    updateActiveOption();
  }

  function moveActive(delta) {
    const count = combo.filtered.length;
    if (!combo.open) {
      open(false);
    } else if (count > 0) {
      setActive((combo.activeIndex + delta + count) % count);
    }
    return true;
  }

  function jumpTo(index) {
    if (!combo.open || combo.filtered.length === 0) return false;
    setActive(index);
    return true;
  }

  function chooseActive() {
    if (!combo.open) return false;
    const chosen = combo.filtered[combo.activeIndex];
    if (chosen) {
      select(chosen.value);
    }
    return true;
  }

  // --- Event handlers ---

  function handleFocus() {
    const department = App.state.department;
    const showingSelected =
      department !== "" && refs.deptInput.value.trim() === App.data.departmentLabel(department);
    open(showingSelected);
  }

  function handleInput() {
    updateClearVisibility();
    if (refs.deptInput.value.trim() === "" && App.state.department !== "") {
      notifyChange("");
    }
    open(false);
  }

  function handleKeydown(event) {
    const handler = KEY_HANDLERS[event.key];
    if (handler && handler()) {
      event.preventDefault();
    }
  }

  function handleBlur() {
    // Defer so a mousedown on an option can select it before the list closes.
    setTimeout(function () {
      if (!refs.deptCombobox.contains(document.activeElement)) {
        close(true);
      }
    }, 0);
  }

  function handleToggle(event) {
    event.preventDefault();
    if (combo.open) {
      close(true);
    } else {
      refs.deptInput.focus();
      open(true);
    }
  }

  function handleClear() {
    refs.deptInput.value = "";
    updateClearVisibility();
    notifyChange("");
    refs.deptInput.focus();
    open(true);
  }

  /* onChange(departmentValue) is called whenever the selection changes. */
  function init(onChange) {
    notifyChange = onChange;
    refs.deptInput.addEventListener("focus", handleFocus);
    refs.deptInput.addEventListener("input", handleInput);
    refs.deptInput.addEventListener("keydown", handleKeydown);
    refs.deptCombobox.addEventListener("focusout", handleBlur);
    refs.deptToggleBtn.addEventListener("mousedown", function (event) {
      event.preventDefault();
    });
    refs.deptToggleBtn.addEventListener("click", handleToggle);
    refs.deptClearBtn.addEventListener("click", handleClear);
  }

  App.combobox = {
    init: init,
    close: close,
    showSelectedLabel: showSelectedLabel
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
