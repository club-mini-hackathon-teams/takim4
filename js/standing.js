/* "Department Standing" card: summary sentence plus the distribution chart. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const el = App.dom.el;
  const format = App.format;

  // --- Summary sentence ---

  function makeSummary(tone, text) {
    return { tone: tone, text: text };
  }

  function yourScore(score) {
    return "Your score (" + format.score(score) + ")";
  }

  function fundedSummary(score, stats, deptLabel) {
    const funded = stats.funded;
    const where = ") in " + deptLabel + ".";
    if (funded.count === 0) {
      return null;
    }
    if (score >= funded.max) {
      return makeSummary("is-funded", yourScore(score) +
        " is at or above last year's highest funded placement (" + format.score(funded.max) + where);
    }
    if (score >= funded.median) {
      return makeSummary("is-funded", yourScore(score) +
        " is at or above last year's funded median (" + format.score(funded.median) + where);
    }
    if (score >= funded.min) {
      return makeSummary("is-funded", yourScore(score) +
        " sits within last year's funded range (" + format.range(funded.min, funded.max) + where);
    }
    return null;
  }

  function unfundedSummary(score, stats, deptLabel) {
    const funded = stats.funded;
    const unfunded = stats.unfunded;
    if (unfunded.count === 0 || score < unfunded.min) {
      return null;
    }
    if (funded.count > 0) {
      return makeSummary("is-placed", yourScore(score) +
        " sits in last year's unfunded range — " + format.score(funded.min - score) +
        " pts below the lowest funded placement (" + format.score(funded.min) + ").");
    }
    return makeSummary("is-placed", yourScore(score) +
      " sits within last year's accepted (unfunded) range (" +
      format.range(unfunded.min, unfunded.max) + ") in " + deptLabel + ".");
  }

  function belowRangeSummary(score, stats, deptLabel) {
    const minimums = [stats.funded, stats.unfunded]
      .filter(function (bucket) {
        return bucket.count > 0;
      })
      .map(function (bucket) {
        return bucket.min;
      });
    if (minimums.length === 0) {
      return null;
    }
    const lowest = Math.min.apply(null, minimums);
    return makeSummary("is-below", yourScore(score) + " is " + format.score(lowest - score) +
      " pts below last year's lowest accepted placement (" + format.score(lowest) + ") in " + deptLabel + ".");
  }

  /* Returns { tone, text } or null when there is nothing to say. */
  function buildSummary(stats, deptLabel, scoreState) {
    if (scoreState.status === "empty") {
      return makeSummary("", "Enter your CGPA and ENG 101/102 grades to place your marker on the scale for " +
        deptLabel + ".");
    }
    if (scoreState.status === "invalid") {
      return makeSummary("is-ineligible", "Fix the CGPA value above to compare your score against " +
        deptLabel + ".");
    }
    if (scoreState.status === "ineligible") {
      return makeSummary("is-ineligible", "Not eligible under 2.50 CGPA. Last year's accepted ranges for " +
        deptLabel + " are shown below as a target reference.");
    }
    const score = scoreState.result.total;
    return fundedSummary(score, stats, deptLabel) ||
      unfundedSummary(score, stats, deptLabel) ||
      belowRangeSummary(score, stats, deptLabel);
  }

  function buildSummaryNode(summary) {
    return el("p", {
      className: "standing-summary" + (summary.tone ? " " + summary.tone : ""),
      text: summary.text
    });
  }

  // --- Card states ---

  function renderEmpty(subtitle, title, body) {
    refs.standingSubtitle.textContent = subtitle;
    refs.deptTotalChip.hidden = true;
    refs.standingContent.appendChild(App.dom.emptyState(title, body));
  }

  function renderStats(stats, deptLabel, scoreState) {
    const userScore = scoreState.status === "eligible" ? scoreState.result.total : null;
    const summary = buildSummary(stats, deptLabel, scoreState);

    refs.deptTotalChip.hidden = false;
    refs.deptTotalChip.textContent = format.pluralize(stats.count, "student", "students");

    if (summary) {
      refs.standingContent.appendChild(buildSummaryNode(summary));
    }
    refs.standingContent.appendChild(App.numberLine.build(stats, deptLabel, userScore));
    refs.standingContent.appendChild(App.numberLine.buildLegend(userScore));
    refs.standingContent.appendChild(App.numberLine.buildStatsGrid(stats));
  }

  function render(scoreState) {
    const department = App.state.department;
    App.dom.clearChildren(refs.standingContent);

    if (!department) {
      renderEmpty(
        "Select a department to view 2026–2027 score ranges.",
        "No department selected",
        "Pick your department on the left to see last year's funded and unfunded score bands."
      );
      return;
    }

    const deptLabel = App.data.departmentLabel(department);
    const stats = App.data.departmentStats(department);
    const subtitle = deptLabel + " — 2026–2027 accepted placements";

    if (stats.count === 0) {
      renderEmpty(
        subtitle,
        "No placement records found",
        "There are no 2026–2027 accepted placements recorded for " + deptLabel + "."
      );
      return;
    }

    refs.standingSubtitle.textContent = subtitle;
    renderStats(stats, deptLabel, scoreState);
  }

  App.standing = {
    render: render
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
