/* Renders the "What if I fail <course>?" impact report card. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const dom = App.dom;
  const fmt = App.format;
  const DEFAULT_CATALOG = "https://catalog.bilkent.edu.tr/";

  function catalogLink(curriculum, text) {
    const raw = curriculum && typeof curriculum.url === "string" ? curriculum.url : "";
    const href = /^https?:\/\//i.test(raw) ? raw : DEFAULT_CATALOG;
    return dom.el("a", {
      href: href,
      target: "_blank",
      rel: "noopener noreferrer",
      text: text
    });
  }

  function renderIdleState() {
    refs.impactSection.classList.remove("is-critical");
    dom.clearChildren(refs.impactContent);
    refs.impactContent.appendChild(dom.el("div", { className: "empty-state" }, [
      dom.el("p", { className: "empty-state-title", text: "Tap a course above to see the estimated impact" }),
      dom.el("p", {
        className: "empty-state-body",
        text: "You'll see before-and-after estimates for CGPA, Erasmus eligibility, and courses in the curriculum that could shift."
      })
    ]));
  }

  function buildHeader(result, onClearSelection) {
    const course = result.course;
    const parsed = fmt.parseSemesterKey(result.semesterKey);
    const parts = [];
    if (course.code) parts.push(course.name);
    parts.push(fmt.credits(course.credits));
    if (course.ects != null) parts.push(fmt.ects(course.ects));
    if (parsed) parts.push(fmt.semesterLabel(parsed.year, parsed.term));

    return dom.el("div", { className: "impact-header" }, [
      dom.el("div", { className: "impact-title-group" }, [
        dom.el("h2", { className: "impact-title", text: "What if I fail " + fmt.courseHeadline(course) + "?" }),
        dom.el("p", { className: "impact-subtitle", text: parts.join(" · ") })
      ]),
      dom.el("div", { className: "impact-header-actions" }, [
        dom.el("span", { className: "estimate-pill", text: "Estimate" }),
        dom.el("button", {
          type: "button",
          className: "btn-ghost",
          text: "Close",
          attrs: { "aria-label": "Close course estimate" },
          onClick: onClearSelection
        })
      ])
    ]);
  }

  function buildEligibilityBanner(result) {
    if (result.transition === "dropped-below") {
      return dom.el("div", { className: "impact-alert", attrs: { role: "status" } }, [
        dom.el("p", { className: "impact-alert-title", text: "Drops below the 2.50 Erasmus eligibility line" }),
        dom.el("p", {
          className: "impact-alert-body",
          text: "Your estimated CGPA falls from " + fmt.number(result.beforeCgpa) + " to " +
            fmt.number(result.afterCgpa) + ". Bilkent requires at least 2.50 CGPA to apply for Erasmus."
        })
      ]);
    }
    if (result.transition === "already-ineligible") {
      const msg = result.noCgpaEffect
        ? "Your current CGPA (" + fmt.number(result.beforeCgpa) + ") is already below the 2.50 Erasmus minimum. Failing this non-credit course does not change CGPA directly."
        : "Your current CGPA (" + fmt.number(result.beforeCgpa) + ") is already below the 2.50 Erasmus minimum and would drop to an estimated " + fmt.number(result.afterCgpa) + ".";
      return dom.el("div", { className: "impact-alert is-warning", attrs: { role: "status" } }, [
        dom.el("p", { className: "impact-alert-title", text: "Below the 2.50 Erasmus minimum" }),
        dom.el("p", { className: "impact-alert-body", text: msg })
      ]);
    }
    return null;
  }

  function buildCgpaGauge(beforeCgpa, afterCgpa) {
    const beforePct = Math.max(0, Math.min(100, (beforeCgpa / 4) * 100));
    const afterPct = Math.max(0, Math.min(100, (afterCgpa / 4) * 100));
    const leftPct = Math.min(beforePct, afterPct);
    const widthPct = Math.abs(beforePct - afterPct);
    const afterSafe = afterCgpa >= 2.5;

    return dom.el("div", { className: "cgpa-gauge", attrs: { "aria-hidden": "true" } }, [
      dom.el("div", { className: "gauge-track" }, [
        dom.el("span", { className: "gauge-cutoff" }),
        widthPct > 0.2 ? dom.el("span", {
          className: "gauge-drop-span",
          style: { left: leftPct + "%", width: widthPct + "%" }
        }) : null,
        dom.el("span", { className: "gauge-dot gauge-dot-before", style: { left: beforePct + "%" } }),
        dom.el("span", {
          className: "gauge-dot gauge-dot-after" + (afterSafe ? " is-safe" : ""),
          style: { left: afterPct + "%" }
        })
      ]),
      dom.el("div", { className: "gauge-labels" }, [
        dom.el("span", { text: "0.00" }),
        dom.el("span", { className: "gauge-label-cutoff", text: "2.50 min" }),
        dom.el("span", { text: "4.00" })
      ])
    ]);
  }

  function buildBeforeAfter(beforeText, afterText, afterClass) {
    return dom.el("div", { className: "before-after" }, [
      dom.el("div", { className: "ba-side" }, [
        dom.el("span", { className: "ba-tag", text: "Before" }),
        dom.el("span", { className: "metric-value", text: beforeText })
      ]),
      dom.el("span", { className: "ba-arrow", text: "→", attrs: { "aria-hidden": "true" } }),
      dom.el("div", { className: "ba-side is-after" }, [
        dom.el("span", { className: "ba-tag", text: "After (est.)" }),
        dom.el("span", { className: "metric-value " + (afterClass || ""), text: afterText })
      ])
    ]);
  }

  function buildCgpaNote(result) {
    if (result.noCgpaEffect) {
      return dom.el("p", {
        className: "metric-note",
        text: "No CGPA effect: this course has no graded credits in the curriculum data. It may still affect ECTS progress, graduation requirements, or prerequisites."
      });
    }
    if (!result.ready) {
      return dom.el("p", {
        className: "metric-note",
        text: "Enter a valid CGPA and graded credits in your profile to calculate the estimated CGPA change."
      });
    }
    let text = "Estimated with F = 0.00 on a first attempt (" +
      result.beforeCredits + " → " + result.afterCredits + " graded credits).";
    if (result.beforeCredits === 0) {
      text += " With 0 prior graded credits, this F becomes your full graded record — edit graded credits if you have prior semesters.";
    }
    return dom.el("p", { className: "metric-note", text: text });
  }

  function buildCgpaRow(result) {
    let rowClass = "metric-row";
    let deltaClass = "metric-delta is-neutral";
    let deltaText = result.noCgpaEffect ? "No CGPA effect" : "Enter profile";
    let afterClass = "is-muted";

    if (result.ready) {
      if (result.noCgpaEffect) {
        deltaText = "No CGPA effect";
        afterClass = "";
      } else {
        const crossed = result.transition === "dropped-below";
        rowClass += crossed ? " is-danger" : (result.cgpaDelta <= -0.15 ? " is-caution" : "");
        deltaClass = "metric-delta " + (crossed || result.afterCgpa < 2.5 ? "is-drop" : "is-warn");
        deltaText = fmt.delta(result.cgpaDelta, "CGPA");
        afterClass = result.afterCgpa < 2.5 ? "is-after-danger" : "is-after-warn";
      }
    }

    const beforeText = result.ready ? fmt.number(result.beforeCgpa) : fmt.EMPTY;
    const afterText = result.ready ? fmt.number(result.afterCgpa) : fmt.EMPTY;

    return dom.el("div", { className: rowClass }, [
      dom.el("div", { className: "metric-row-head" }, [
        dom.el("h3", { className: "metric-label", text: "Estimated CGPA" }),
        dom.el("span", { className: deltaClass, text: deltaText })
      ]),
      buildBeforeAfter(beforeText, afterText, afterClass),
      result.ready ? buildCgpaGauge(result.beforeCgpa, result.afterCgpa) : null,
      buildCgpaNote(result)
    ]);
  }

  function buildErasmusNote(result) {
    if (!result.ready) {
      const msg = result.noCgpaEffect
        ? "No direct Erasmus score change because this course has no graded credits. Enter your CGPA to view your current Erasmus score."
        : "Enter your CGPA (and ENG 101 / ENG 102 grades if taken) to estimate your Bilkent Erasmus score change.";
      return dom.el("p", { className: "metric-note", text: msg });
    }
    const children = [];
    if (result.noCgpaEffect) {
      children.push("Unchanged because this course carries no graded credits. ");
    } else if (result.transition === "dropped-below") {
      const gap = Math.max(0, 2.5 - result.afterCgpa);
      children.push("You would need +" + gap.toFixed(2) + " CGPA to return to the 2.50 eligibility threshold. ");
    } else if (result.transition === "already-ineligible") {
      const gap = Math.max(0, 2.5 - result.afterCgpa);
      children.push("Currently below 2.50; estimated +" + gap.toFixed(2) + " CGPA needed to become eligible. ");
    } else {
      const margin = Math.max(0, result.afterCgpa - 2.5);
      children.push("Still eligible with +" + margin.toFixed(2) + " CGPA margin above the 2.50 minimum. ");
    }
    if (result.englishOverlap) {
      children.push("Note: failing " + result.englishOverlap + " would also remove its English grade points until passed. ");
    }
    children.push(dom.el("a", { href: "index.html", text: "Compare on Erasmus calculator →" }));
    return dom.el("p", { className: "metric-note" }, children);
  }

  function buildErasmusRow(result) {
    let rowClass = "metric-row";
    let deltaClass = "metric-delta is-neutral";
    let deltaText = result.noCgpaEffect ? "No change" : "Enter profile";
    let beforeText = fmt.EMPTY;
    let afterText = fmt.EMPTY;
    let afterClass = "is-muted";

    if (result.ready) {
      beforeText = result.beforeErasmus.eligible ? fmt.number(result.beforeErasmus.total) : "Not eligible";
      afterText = result.afterErasmus.eligible ? fmt.number(result.afterErasmus.total) : "Not eligible";

      if (result.transition === "dropped-below") {
        rowClass += " is-danger";
        deltaClass = "metric-delta is-drop";
        deltaText = "Loses eligibility";
        afterClass = "is-after-danger";
      } else if (result.transition === "already-ineligible") {
        rowClass += " is-caution";
        deltaClass = "metric-delta is-drop";
        deltaText = "Below 2.50 CGPA";
        afterClass = "is-after-danger";
      } else if (result.noCgpaEffect) {
        deltaClass = "metric-delta is-safe";
        deltaText = "No change";
        afterClass = "";
      } else {
        const tight = result.afterCgpa - 2.5 < 0.15;
        if (tight) rowClass += " is-caution";
        deltaClass = "metric-delta " + (tight ? "is-warn" : "is-neutral");
        deltaText = fmt.delta(result.scoreDelta, "pts");
        afterClass = tight ? "is-after-warn" : "";
      }
    }

    return dom.el("div", { className: rowClass }, [
      dom.el("div", { className: "metric-row-head" }, [
        dom.el("h3", { className: "metric-label", text: "Estimated Erasmus Score" }),
        dom.el("span", { className: deltaClass, text: deltaText })
      ]),
      buildBeforeAfter(beforeText, afterText, afterClass),
      buildErasmusNote(result)
    ]);
  }

  function buildDependentsSection(result) {
    const deps = result.dependents;
    const chipText = deps.length
      ? fmt.pluralize(deps.length, "course found", "courses found")
      : "Partial data";

    const head = dom.el("div", { className: "section-subhead" }, [
      dom.el("h3", { text: "Courses That Could Shift" }),
      dom.el("span", { className: "count-chip", text: chipText })
    ]);

    let body;
    if (deps.length > 0) {
      const items = deps.map(function (dep) {
        return dom.el("li", { className: "dep-item" }, [
          dom.el("div", { className: "dep-main" }, [
            dom.el("span", { className: "dep-code", text: dep.code || "Elective" }),
            dom.el("span", { className: "dep-name", text: dep.name })
          ]),
          dom.el("span", { className: "dep-sem", text: fmt.semesterLabel(dep.year, dep.term) })
        ]);
      });
      body = dom.el("div", {}, [
        dom.el("ul", { className: "dependents-list" }, items),
        dom.el("p", { className: "dep-caveat" }, [
          "Prerequisite data is partial — additional courses may also depend on ",
          fmt.courseHeadline(result.course),
          ". Check the ",
          catalogLink(result.curriculum, "official Bilkent catalog"),
          " and confirm graduation impact with your advisor."
        ])
      ]);
    } else {
      const detail = result.course.code
        ? "Our prerequisite dataset is partial, so other courses may still require " + result.course.code + ". Check the "
        : "Elective slots do not have a fixed course code, and our prerequisite dataset is partial. Check the ";
      body = dom.el("div", { className: "dep-empty" }, [
        dom.el("p", { className: "dep-empty-title", text: "No dependent courses found in our data" }),
        dom.el("p", {}, [
          detail,
          catalogLink(result.curriculum, "official Bilkent catalog"),
          " to verify prerequisites and confirm with your advisor."
        ])
      ]);
    }

    return dom.el("section", { className: "dependents-section", attrs: { "aria-label": "Dependent courses" } }, [
      head,
      body
    ]);
  }

  function buildNextStepBox(nextStep) {
    return dom.el("div", { className: "next-step-box" }, [
      dom.el("p", { className: "next-step-label", text: "Suggested Next Step" }),
      dom.el("p", { className: "next-step-text", text: nextStep })
    ]);
  }

  function render(result, onClearSelection) {
    if (!result) {
      renderIdleState();
      return;
    }

    refs.impactSection.classList.toggle("is-critical", result.transition === "dropped-below");
    dom.clearChildren(refs.impactContent);

    const nodes = [
      buildHeader(result, onClearSelection),
      buildEligibilityBanner(result),
      dom.el("div", { className: "metric-stack" }, [
        buildCgpaRow(result),
        buildErasmusRow(result)
      ]),
      buildDependentsSection(result),
      buildNextStepBox(result.nextStep),
      dom.el("p", {
        className: "impact-footnote",
        text: "All figures are estimates only. Prerequisite data is partial and any graduation or standing impact must be confirmed with your academic advisor."
      })
    ];

    nodes.forEach(function (node) {
      if (node) refs.impactContent.appendChild(node);
    });
  }

  App.impact = {
    render: render
  };
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
