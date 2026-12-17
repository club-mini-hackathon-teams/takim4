/* Renders the current semester's courses and elective slots as tappable cards. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const dom = App.dom;
  const fmt = App.format;

  function countKnownDependents(curriculum, course) {
    if (!course.code || !globalThis.WhatIf) return 0;
    return globalThis.WhatIf.dependents(curriculum, course.code).length;
  }

  function buildCardTop(course, depCount) {
    const isElective = !course.code;
    const codeBadge = dom.el("span", {
      className: "course-code-badge" + (isElective ? " is-elective" : ""),
      text: isElective ? "Elective" : course.code
    });
    const depChip = depCount > 0
      ? dom.el("span", {
          className: "course-dep-hint",
          text: fmt.pluralize(depCount, "dependent", "dependents")
        })
      : null;
    return dom.el("div", { className: "course-card-top" }, [codeBadge, depChip]);
  }

  function buildMetaRow(course) {
    const isNonCredit = course.credits == null || course.credits === 0;
    const creditPill = dom.el("span", {
      className: "course-meta-pill" + (isNonCredit ? " is-noncredit" : ""),
      text: fmt.credits(course.credits)
    });
    const ectsText = fmt.ects(course.ects);
    const ectsPill = ectsText
      ? dom.el("span", { className: "course-meta-pill", text: ectsText })
      : null;
    return dom.el("div", { className: "course-meta-row" }, [creditPill, ectsPill]);
  }

  function buildCourseCard(curriculum, course, index, isSelected, onSelect) {
    const depCount = countKnownDependents(curriculum, course);
    const classes = ["course-card"];
    if (isSelected) classes.push("is-selected");
    if (!course.code) classes.push("is-elective");

    return dom.el("button", {
      type: "button",
      className: classes.join(" "),
      attrs: { "aria-pressed": isSelected ? "true" : "false" },
      onClick: function () { onSelect(index); }
    }, [
      buildCardTop(course, depCount),
      dom.el("span", { className: "course-name", text: course.name }),
      buildMetaRow(course)
    ]);
  }

  function renderHeader(semesterKey, count) {
    const parsed = fmt.parseSemesterKey(semesterKey);
    const semLabel = parsed ? fmt.semesterLabel(parsed.year, parsed.term) : "Selected semester";
    refs.coursesSubtitle.textContent =
      semLabel + " — tap any course or elective slot to estimate failing it.";
    refs.coursesCountChip.hidden = count === 0;
    refs.coursesCountChip.textContent = fmt.pluralize(count, "course", "courses");
  }

  function render(curriculum, semesterKey, courses, selectedIndex, onSelect) {
    renderHeader(semesterKey, courses.length);
    dom.clearChildren(refs.coursesGrid);

    if (!courses.length) {
      refs.coursesGrid.appendChild(dom.el("div", { className: "empty-state" }, [
        dom.el("p", { className: "empty-state-title", text: "No courses listed for this semester" }),
        dom.el("p", { className: "empty-state-body", text: "Choose another semester from your academic profile." })
      ]));
      return;
    }

    courses.forEach(function (course, index) {
      const card = buildCourseCard(curriculum, course, index, index === selectedIndex, onSelect);
      refs.coursesGrid.appendChild(card);
    });
  }

  App.courses = {
    render: render
  };
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
