/* "How scores moved" card: multi-year history index, accessible table and view. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const el = App.dom.el;
  const format = App.format;

  const YEARS = [
    "2021-2022",
    "2022-2023",
    "2023-2024",
    "2024-2025",
    "2025-2026",
    "2026-2027"
  ];
  const MISSING_YEAR = "2025-2026";
  const TABLE_COLUMNS = ["Year", "Placed", "Min", "Median", "Max"];

  let tableOpen = false;

  // --- Data indexing ---

  function summarizeScores(scores) {
    if (scores.length === 0) {
      return { count: 0, min: null, median: null, max: null };
    }
    const sorted = scores.slice().sort(function (a, b) {
      return a - b;
    });
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
    return {
      count: sorted.length,
      min: sorted[0],
      median: median,
      max: sorted[sorted.length - 1]
    };
  }

  function toYearEntry(year, scores) {
    return Object.assign(
      {
        year: year,
        label: year.replace("-", "–"),
        shortLabel: year.slice(0, 4) + "–" + year.slice(7),
        missing: year === MISSING_YEAR
      },
      summarizeScores(scores)
    );
  }

  function buildHistoryIndex(rows) {
    const byDept = new Map();
    rows.forEach(function (row) {
      if (!row || !row.department || !row.year || !Number.isFinite(row.score)) {
        return;
      }
      let byYear = byDept.get(row.department);
      if (!byYear) {
        byYear = new Map();
        byDept.set(row.department, byYear);
      }
      let list = byYear.get(row.year);
      if (!list) {
        list = [];
        byYear.set(row.year, list);
      }
      list.push(row.score);
    });

    const index = new Map();
    byDept.forEach(function (byYear, dept) {
      let totalCount = 0;
      let yearsWithData = 0;
      const series = YEARS.map(function (year) {
        const entry = toYearEntry(year, byYear.get(year) || []);
        totalCount += entry.count;
        if (entry.count > 0) yearsWithData += 1;
        return entry;
      });
      index.set(dept, {
        series: series,
        totalCount: totalCount,
        yearsWithData: yearsWithData
      });
    });
    return index;
  }

  const historyRows = Array.isArray(globalThis.HISTORY) ? globalThis.HISTORY : [];
  const historyIndex = buildHistoryIndex(historyRows);

  // --- Accessible data table & dataset note ---

  function buildTableRow(entry) {
    if (entry.missing) {
      return el("tr", { className: "is-missing-row" }, [
        el("th", { attrs: { scope: "row" }, text: entry.label }),
        el("td", { attrs: { colspan: "4" }, text: "Data missing (no 2025–2026 file)" })
      ]);
    }
    return el("tr", null, [
      el("th", { attrs: { scope: "row" }, text: entry.label }),
      el("td", { text: entry.count }),
      el("td", { text: format.score(entry.min) }),
      el("td", { text: format.score(entry.median) }),
      el("td", { text: format.score(entry.max) })
    ]);
  }

  function buildDataTable(series, deptLabel) {
    const headerRow = el(
      "tr",
      null,
      TABLE_COLUMNS.map(function (heading) {
        return el("th", { attrs: { scope: "col" }, text: heading });
      })
    );
    const details = el("details", { className: "history-details", open: tableOpen }, [
      el("summary", {
        className: "history-details-summary",
        text: "Yearly numbers (accessible table)"
      }),
      el("div", { className: "history-table-scroll" }, [
        el("table", { className: "history-table" }, [
          el("caption", {
            className: "sr-only",
            text: "Yearly placed undergraduate Erasmus scores for " + deptLabel
          }),
          el("thead", null, [headerRow]),
          el("tbody", null, series.map(buildTableRow))
        ])
      ])
    ]);
    details.addEventListener("toggle", function () {
      tableOpen = details.open;
    });
    return details;
  }

  function buildNote() {
    return el("p", {
      className: "history-note",
      text: "Only placed undergraduate students are included (rejected applicants are not in the dataset). 2025–2026 data is missing."
    });
  }

  // --- Render ---

  function renderEmpty(deptLabel) {
    refs.historySubtitle.textContent = deptLabel + " — 2021–2027 undergraduate placements";
    refs.historyContent.appendChild(App.dom.emptyState(
      "No historical placement data",
      "No multi-year undergraduate placement records were found for " + deptLabel + "."
    ));
    refs.historyContent.appendChild(buildNote());
  }

  function render(scoreState) {
    const department = App.state.department;
    App.dom.clearChildren(refs.historyContent);

    if (!department) {
      refs.historyCard.hidden = true;
      return;
    }

    refs.historyCard.hidden = false;
    const deptLabel = App.data.departmentLabel(department);
    const data = historyIndex.get(department);

    if (!data || data.totalCount === 0) {
      renderEmpty(deptLabel);
      return;
    }

    const userScore = scoreState.status === "eligible" ? scoreState.result.total : null;
    refs.historySubtitle.textContent =
      deptLabel + " — " + format.pluralize(data.yearsWithData, "year", "years") +
      " of placed scores (" + format.pluralize(data.totalCount, "placement", "placements") + ")";

    refs.historyContent.appendChild(App.historyChart.build(data.series, deptLabel, userScore));
    refs.historyContent.appendChild(App.historyChart.buildLegend(userScore));
    refs.historyContent.appendChild(buildDataTable(data.series, deptLabel));
    refs.historyContent.appendChild(buildNote());
  }

  App.history = {
    render: render
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
