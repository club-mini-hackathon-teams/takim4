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

  function fundedSummary(score, stats) {
    const funded = stats.funded;
    if (!funded.count || score < funded.min) return null;
    if (score >= funded.max) {
      return makeSummary("is-funded", "You match or beat the top funded score (" + format.score(funded.max) + ").");
    }
    if (score >= funded.median) {
      return makeSummary("is-funded", "Your score meets or exceeds the funded median (" + format.score(funded.median) + ").");
    }
    return makeSummary("is-funded", "Your score is in the funded range (" +
      format.range(funded.min, funded.max) + ").");
  }

  function unfundedSummary(score, stats) {
    const { funded, unfunded } = stats;
    if (!unfunded.count || score < unfunded.min) return null;
    if (funded.count) {
      return makeSummary("is-placed", "You’re " + format.score(funded.min - score) +
        " points below the lowest funded score (" + format.score(funded.min) + ").");
    }
    return makeSummary("is-placed", "You meet the placement minimum (" +
      format.score(unfunded.min) + "). No funded places were recorded.");
  }

  function belowRangeSummary(score, stats) {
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
    return makeSummary("is-below", "You’re " + format.score(lowest - score) +
      " points below the lowest accepted score (" + format.score(lowest) + ").");
  }

  function buildSummary(stats, scoreState) {
    if (scoreState.status === "empty") {
      return makeSummary("", "Enter your grades to compare scores.");
    }
    if (scoreState.status === "invalid") {
      return makeSummary("is-ineligible", "Check your CGPA to compare scores.");
    }
    if (scoreState.status === "ineligible") {
      return makeSummary("is-ineligible", "You need a CGPA of at least 2.50 to apply.");
    }
    const score = scoreState.result.total;
    return fundedSummary(score, stats) ||
      unfundedSummary(score, stats) ||
      belowRangeSummary(score, stats);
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
    const summary = buildSummary(stats, scoreState);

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
        "2026–2027 placements",
        "Choose your department",
        "See scores with and without funding."
      );
      return;
    }

    const deptLabel = App.data.departmentLabel(department);
    const stats = App.data.departmentStats(department);
    const subtitle = deptLabel + " — 2026–2027 placements";

    if (stats.count === 0) {
      renderEmpty(
        subtitle,
        "No placement records found",
        "There are no 2026–2027 placements recorded for " + deptLabel + "."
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
