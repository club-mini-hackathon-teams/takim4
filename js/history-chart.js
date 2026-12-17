/* Inline SVG chart and legend for the "How scores moved" section. */
(function (App) {
  "use strict";

  const el = App.dom.el;
  const format = App.format;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const MAX_SCORE = 102;
  const Y_TICKS = [0, 25, 50, 75, 100];

  const VIEW = { width: 560, height: 232 };
  const PLOT = { left: 40, right: 544, top: 20, bottom: 184 };
  const BAR_WIDTH = 18;
  const MIN_BAR_HEIGHT = 10;
  const MISSING_COL_WIDTH = 44;
  const PILL_WIDTH = 88;
  const PILL_HEIGHT = 20;
  const HIDDEN = { "aria-hidden": "true" };

  // --- SVG & geometry helpers ---

  function svgEl(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (name) {
      if (attrs[name] != null) {
        node.setAttribute(name, String(attrs[name]));
      }
    });
    (children || []).forEach(function (child) {
      if (child == null) return;
      node.appendChild(
        typeof child === "string" || typeof child === "number"
          ? document.createTextNode(String(child))
          : child
      );
    });
    return node;
  }

  function slotCenterX(index, count) {
    const slotWidth = (PLOT.right - PLOT.left) / count;
    return PLOT.left + (index + 0.5) * slotWidth;
  }

  function scoreToY(score) {
    const clamped = Math.max(0, Math.min(MAX_SCORE, score));
    return PLOT.bottom - (clamped / MAX_SCORE) * (PLOT.bottom - PLOT.top);
  }

  // --- SVG layers ---

  function buildGridLayer() {
    const nodes = [];
    Y_TICKS.forEach(function (tick) {
      const y = scoreToY(tick);
      nodes.push(svgEl("line", {
        class: "hc-grid-line" + (tick === 0 ? " is-baseline" : ""),
        x1: PLOT.left, y1: y, x2: PLOT.right, y2: y
      }));
      nodes.push(svgEl("text", {
        class: "hc-axis-label",
        x: PLOT.left - 8, y: y + 3.5, "text-anchor": "end"
      }, [tick]));
    });
    return svgEl("g", { class: "hc-grid" }, nodes);
  }

  function buildMissingColumn(cx) {
    const midY = (PLOT.top + PLOT.bottom) / 2;
    return svgEl("g", { class: "hc-missing-col" }, [
      svgEl("rect", {
        class: "hc-missing-bg",
        x: cx - MISSING_COL_WIDTH / 2, y: PLOT.top,
        width: MISSING_COL_WIDTH, height: PLOT.bottom - PLOT.top, rx: 10
      }),
      svgEl("text", {
        class: "hc-missing-label",
        x: cx, y: midY + 4, "text-anchor": "middle"
      }, ["No data"])
    ]);
  }

  function buildRangeShape(entry, cx) {
    if (format.isSameScore(entry.min, entry.max)) {
      return svgEl("circle", {
        class: "hc-range-point", cx: cx, cy: scoreToY(entry.median), r: 8
      });
    }
    const yTop = scoreToY(entry.max);
    const yBot = scoreToY(entry.min);
    const height = Math.max(yBot - yTop, MIN_BAR_HEIGHT);
    const rawY = (yTop + yBot) / 2 - height / 2;
    const y = Math.max(PLOT.top, Math.min(PLOT.bottom - height, rawY));
    return svgEl("rect", {
      class: "hc-range",
      x: cx - BAR_WIDTH / 2, y: y,
      width: BAR_WIDTH, height: height, rx: BAR_WIDTH / 2
    });
  }

  function buildMedianSegments(series) {
    const lines = [];
    for (let i = 0; i < series.length - 1; i += 1) {
      if (series[i].count > 0 && series[i + 1].count > 0) {
        lines.push(svgEl("line", {
          class: "hc-median-line",
          x1: slotCenterX(i, series.length), y1: scoreToY(series[i].median),
          x2: slotCenterX(i + 1, series.length), y2: scoreToY(series[i + 1].median)
        }));
      }
    }
    return svgEl("g", { class: "hc-median-lines" }, lines);
  }

  function yearTooltip(entry) {
    return entry.label + ": " + format.pluralize(entry.count, "student", "students") +
      ", min " + format.score(entry.min) +
      ", median " + format.score(entry.median) +
      ", max " + format.score(entry.max);
  }

  function buildYearColumn(entry, index, count) {
    const cx = slotCenterX(index, count);
    const children = [];
    if (entry.missing) {
      children.push(buildMissingColumn(cx));
    } else if (entry.count > 0) {
      children.push(svgEl("title", null, [yearTooltip(entry)]));
      children.push(buildRangeShape(entry, cx));
      children.push(svgEl("circle", {
        class: "hc-median-dot", cx: cx, cy: scoreToY(entry.median), r: 4.5
      }));
    }
    children.push(svgEl("text", {
      class: "hc-year-label" + (entry.missing ? " is-missing" : ""),
      x: cx, y: PLOT.bottom + 18, "text-anchor": "middle"
    }, [entry.shortLabel]));
    children.push(svgEl("text", {
      class: "hc-count-label",
      x: cx, y: PLOT.bottom + 33, "text-anchor": "middle"
    }, [entry.missing ? "missing" : entry.count > 0 ? "n=" + entry.count : format.EMPTY]));
    return svgEl("g", { class: "hc-year-col" }, children);
  }

  function buildUserScoreLine(userScore) {
    const y = scoreToY(userScore);
    const pillX = PLOT.right - PILL_WIDTH - 2;
    const pillY = y - PILL_HEIGHT - 5 >= 2 ? y - PILL_HEIGHT - 5 : y + 5;
    return svgEl("g", { class: "hc-user-layer" }, [
      svgEl("line", {
        class: "hc-user-line", x1: PLOT.left, y1: y, x2: PLOT.right, y2: y
      }),
      svgEl("rect", {
        class: "hc-user-pill",
        x: pillX, y: pillY, width: PILL_WIDTH, height: PILL_HEIGHT, rx: PILL_HEIGHT / 2
      }),
      svgEl("text", {
        class: "hc-user-text",
        x: pillX + PILL_WIDTH / 2, y: pillY + 13.5, "text-anchor": "middle"
      }, ["You · " + format.score(userScore)])
    ]);
  }

  function describeHistory(series, deptLabel, userScore) {
    const parts = series.map(function (entry) {
      if (entry.missing) return entry.label + ": missing data";
      if (entry.count === 0) return entry.label + ": no placements";
      return entry.label + ": " + entry.count + " placed, " +
        format.range(entry.min, entry.max) + ", median " + format.score(entry.median);
    });
    return "Placed undergraduate score history for " + deptLabel + ". " +
      parts.join(". ") +
      (userScore !== null ? ". Your current score: " + format.score(userScore) + "." : ".");
  }

  // --- Public builders ---

  function buildChart(series, deptLabel, userScore) {
    const children = [
      svgEl("title", { id: "history-chart-title" }, [
        "How placed scores moved in " + deptLabel + " (2021–2022 to 2026–2027)"
      ]),
      svgEl("desc", { id: "history-chart-desc" }, [
        describeHistory(series, deptLabel, userScore)
      ]),
      buildGridLayer(),
      buildMedianSegments(series),
      svgEl("g", { class: "hc-columns" }, series.map(function (entry, i) {
        return buildYearColumn(entry, i, series.length);
      }))
    ];
    if (userScore !== null) {
      children.push(buildUserScoreLine(userScore));
    }
    return el("div", { className: "history-chart-frame" }, [
      svgEl("svg", {
        class: "history-svg",
        viewBox: "0 0 " + VIEW.width + " " + VIEW.height,
        role: "img",
        "aria-labelledby": "history-chart-title history-chart-desc"
      }, children)
    ]);
  }

  function legendItem(swatchClass, text) {
    return el("span", { className: "legend-item" }, [
      el("span", { className: swatchClass, attrs: HIDDEN }),
      text
    ]);
  }

  function buildLegend(userScore) {
    const items = [
      legendItem("hc-swatch-range", "Min–max range"),
      legendItem("hc-swatch-median", "Median")
    ];
    if (userScore !== null) {
      items.push(legendItem("hc-swatch-you", "Your score (" + format.score(userScore) + ")"));
    }
    return el("div", { className: "history-legend" }, items);
  }

  App.historyChart = {
    build: buildChart,
    buildLegend: buildLegend
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
