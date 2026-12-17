/* Department score distribution chart: number line, legend and stat boxes. */
(function (App) {
  "use strict";

  const el = App.dom.el;
  const format = App.format;
  const toPercent = format.scoreToPercent;

  const AXIS_TICKS = [0, 25, 50, 75, 102];
  const GRID_LINES = [0, 25, 50, 75, 100];
  const MIN_BAND_WIDTH = 1.2;
  const MARKER_EDGE_PERCENT = 16;

  const BUCKETS = [
    { key: "funded", lane: "Funded", title: "Funded (Hibeli)", dot: "nl-dot-funded", band: "nl-band-funded" },
    { key: "unfunded", lane: "Unfunded", title: "Unfunded (Hibesiz)", dot: "nl-dot-unfunded", band: "nl-band-unfunded" }
  ];

  const HIDDEN = { "aria-hidden": "true" };

  function percentStyle(score) {
    return { left: toPercent(score) + "%" };
  }

  function dotTitle(dotClass, text) {
    return el("span", { className: "nl-lane-title" }, [
      el("span", { className: "nl-dot " + dotClass, attrs: HIDDEN }),
      text
    ]);
  }

  // --- Lanes ---

  function buildLaneHead(label, dotClass, bucket) {
    return el("div", { className: "nl-lane-head" }, [
      dotTitle(dotClass, label + " (" + bucket.count + ")"),
      el("span", {
        className: "nl-lane-range-text",
        text: bucket.count > 0 ? format.range(bucket.min, bucket.max) : "No placements"
      })
    ]);
  }

  function buildBand(label, bandClass, bucket, isPoint) {
    const minPct = toPercent(bucket.min);
    const style = isPoint
      ? { left: minPct + "%" }
      : { left: minPct + "%", width: Math.max(toPercent(bucket.max) - minPct, MIN_BAND_WIDTH) + "%" };
    return el("div", {
      className: "nl-band " + bandClass + (isPoint ? " is-point" : ""),
      style: style,
      attrs: {
        title:
          label + ": min " + format.score(bucket.min) +
          ", median " + format.score(bucket.median) +
          ", max " + format.score(bucket.max)
      }
    });
  }

  function buildMedian(label, bucket) {
    return el("div", {
      className: "nl-median",
      style: percentStyle(bucket.median),
      attrs: { title: label + " median: " + format.score(bucket.median) }
    });
  }

  function buildTrack(config, bucket) {
    const isPoint = format.isSameScore(bucket.min, bucket.max);
    const children = [buildBand(config.lane, config.band, bucket, isPoint)];
    if (!isPoint) {
      children.push(buildMedian(config.lane, bucket));
    }
    return el("div", { className: "nl-track" }, children);
  }

  function buildLane(config, bucket) {
    const body = bucket.count > 0
      ? buildTrack(config, bucket)
      : el("div", { className: "nl-empty-lane", text: "No " + config.lane.toLowerCase() + " placements recorded" });
    return el("div", { className: "nl-lane" }, [buildLaneHead(config.lane, config.dot, bucket), body]);
  }

  // --- Plot decorations ---

  function buildGrid() {
    return el(
      "div",
      { className: "nl-grid", attrs: HIDDEN },
      GRID_LINES.map(function (tick) {
        return el("div", { className: "nl-grid-line", style: percentStyle(tick) });
      })
    );
  }

  function markerAlignClass(pct) {
    if (pct < MARKER_EDGE_PERCENT) return " align-left";
    if (pct > 100 - MARKER_EDGE_PERCENT) return " align-right";
    return "";
  }

  function buildMarker(score) {
    const pct = toPercent(score);
    return el(
      "div",
      { className: "nl-marker" + markerAlignClass(pct), style: { left: pct + "%" }, attrs: HIDDEN },
      [el("span", { className: "nl-marker-pill", text: "You · " + format.score(score) })]
    );
  }

  function tickClass(index) {
    if (index === 0) return "nl-tick is-start";
    if (index === AXIS_TICKS.length - 1) return "nl-tick is-end";
    return "nl-tick";
  }

  function buildAxis() {
    return el(
      "div",
      { className: "nl-axis", attrs: HIDDEN },
      AXIS_TICKS.map(function (tick, index) {
        return el("span", { className: tickClass(index), style: percentStyle(tick), text: tick });
      })
    );
  }

  function describeBucket(bucket) {
    if (bucket.count === 0) return "none";
    return bucket.count + " students, " + format.range(bucket.min, bucket.max) +
      ", median " + format.score(bucket.median);
  }

  function chartLabel(stats, deptLabel, userScore) {
    return "Score distribution for " + deptLabel +
      ". Funded: " + describeBucket(stats.funded) +
      ". Unfunded: " + describeBucket(stats.unfunded) +
      (userScore !== null ? ". Your score: " + format.score(userScore) + "." : ".");
  }

  // --- Public builders (userScore is null when no marker should be drawn) ---

  function buildNumberLine(stats, deptLabel, userScore) {
    const hasMarker = userScore !== null;
    const plotChildren = [buildGrid()].concat(
      BUCKETS.map(function (config) {
        return buildLane(config, stats[config.key]);
      })
    );
    if (hasMarker) {
      plotChildren.push(buildMarker(userScore));
    }
    return el(
      "div",
      {
        className: "nl-container" + (hasMarker ? "" : " no-marker"),
        attrs: { role: "img", "aria-label": chartLabel(stats, deptLabel, userScore) }
      },
      [el("div", { className: "nl-plot" }, plotChildren), buildAxis()]
    );
  }

  function legendItem(swatchClass, text) {
    return el("span", { className: "legend-item" }, [
      el("span", { className: swatchClass, attrs: HIDDEN }),
      text
    ]);
  }

  function buildLegend(userScore) {
    const items = [legendItem("legend-median-swatch", "Median")];
    if (userScore !== null) {
      items.push(legendItem("legend-you-swatch", "Your score (" + format.score(userScore) + ")"));
    }
    return el("div", { className: "nl-legend" }, items);
  }

  function statCell(label, value) {
    return el("div", { className: "stat-cell" }, [
      el("span", { className: "stat-cell-label", text: label }),
      el("span", { className: "stat-cell-val", text: format.score(value) })
    ]);
  }

  function buildStatBox(config, bucket) {
    return el("div", { className: "stat-box" }, [
      el("div", { className: "stat-box-head" }, [
        dotTitle(config.dot, config.title),
        el("span", { className: "nl-lane-range-text", text: bucket.count + " placed" })
      ]),
      el("div", { className: "stat-triplets" }, [
        statCell("Min", bucket.min),
        statCell("Median", bucket.median),
        statCell("Max", bucket.max)
      ])
    ]);
  }

  function buildStatsGrid(stats) {
    return el(
      "div",
      { className: "stats-grid" },
      BUCKETS.map(function (config) {
        return buildStatBox(config, stats[config.key]);
      })
    );
  }

  App.numberLine = {
    build: buildNumberLine,
    buildLegend: buildLegend,
    buildStatsGrid: buildStatsGrid
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
