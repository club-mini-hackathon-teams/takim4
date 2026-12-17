/* "Partner Universities" card: status filters and one card per university. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const el = App.dom.el;
  const format = App.format;

  const FILTERS = [
    { key: "all", label: "All" },
    { key: "funded", label: "Funded" },
    { key: "placed", label: "Placed" },
    { key: "below", label: "Below" }
  ];

  const STATUS_BADGES = {
    funded: { badgeClass: "badge-funded", itemClass: "status-funded", label: "Funded last year at this score" },
    placed: { badgeClass: "badge-placed", itemClass: "status-placed", label: "Placed last year at this score" },
    below: { badgeClass: "badge-below", itemClass: "status-below", label: "Below last year's lowest" }
  };

  const INELIGIBLE_BADGE = { badgeClass: "badge-ineligible", itemClass: "", label: "Not eligible (CGPA < 2.50)" };

  /* Badge for a university, or null when there is no valid score to compare. */
  function badgeFor(status, scoreStatus) {
    if (scoreStatus === "ineligible") return INELIGIBLE_BADGE;
    if (scoreStatus !== "eligible") return null;
    return STATUS_BADGES[status];
  }

  function countWithStatus(universities, key) {
    if (key === "all") return universities.length;
    return universities.filter(function (u) {
      return u.status === key;
    }).length;
  }

  function formatPlacementBreakdown(item) {
    const parts = [];
    if (item.fundedCount > 0) parts.push(item.fundedCount + " funded");
    if (item.unfundedCount > 0) parts.push(item.unfundedCount + " unfunded");
    const detail = parts.length > 0 ? " (" + parts.join(", ") + ")" : "";
    return item.count + " placed" + detail;
  }

  // --- Filters ---

  function buildFilterChip(filter, count, onSelect) {
    return el(
      "button",
      {
        type: "button",
        className: "filter-chip",
        attrs: { "aria-pressed": App.state.uniFilter === filter.key ? "true" : "false" },
        onClick: function () {
          onSelect(filter.key);
        }
      },
      [filter.label, el("span", { className: "filter-count", text: count })]
    );
  }

  function renderFilters(universities, onSelect) {
    refs.uniFilters.hidden = false;
    FILTERS.forEach(function (filter) {
      const count = countWithStatus(universities, filter.key);
      refs.uniFilters.appendChild(buildFilterChip(filter, count, onSelect));
    });
  }

  function visibleUniversities(universities) {
    const filter = App.state.uniFilter;
    if (filter === "all") return universities;
    return universities.filter(function (u) {
      return u.status === filter;
    });
  }

  // --- University card ---

  function statItem(label, value) {
    return el("span", { className: "uni-stat-item" }, [label, el("strong", { text: value })]);
  }

  function buildCardTop(item, badge) {
    const parsed = format.splitUniversity(item.university);
    const meta = [
      parsed.code ? el("span", { className: "uni-code", text: parsed.code }) : null,
      item.country ? el("span", { text: item.country }) : null
    ];
    return el("div", { className: "uni-top" }, [
      el("div", { className: "uni-title-group" }, [
        el("h3", { className: "uni-name", text: parsed.name }),
        el("div", { className: "uni-meta" }, meta)
      ]),
      badge ? el("span", { className: "uni-badge " + badge.badgeClass, text: badge.label }) : null
    ]);
  }

  function buildGrantStat(country) {
    const grant = App.grants ? App.grants.forCountry(country) : null;
    if (!grant) {
      return null;
    }
    if (grant.amount != null) {
      return statItem("If funded: ", "EUR " + grant.amount + "/month");
    }
    return el("span", { className: "uni-stat-item" }, [
      el("strong", { text: grant.label })
    ]);
  }

  function buildCardStats(item) {
    return el("div", { className: "uni-stats" }, [
      statItem("Accepted: ", formatPlacementBreakdown(item)),
      statItem("Score range: ", format.range(item.min, item.max)),
      item.fundedMin != null ? statItem("Lowest funded: ", format.score(item.fundedMin)) : null,
      buildGrantStat(item.country)
    ]);
  }

  function buildUniversityCard(item, scoreStatus) {
    const badge = badgeFor(item.status, scoreStatus);
    const itemClass = badge && badge.itemClass ? " " + badge.itemClass : "";
    return el("article", { className: "uni-item" + itemClass }, [
      buildCardTop(item, badge),
      buildCardStats(item)
    ]);
  }

  // --- Card states ---

  function renderEmptyList(title, body) {
    refs.uniList.appendChild(App.dom.emptyState(title, body));
  }

  function renderNoDepartment() {
    refs.uniFilters.hidden = true;
    refs.uniSubtitle.textContent = "Accepted placements by partner university from last year.";
    renderEmptyList(
      "Partner universities will appear here",
      "Choose a department to explore every university that accepted students in 2026–2027."
    );
  }

  function renderNoUniversities(deptLabel) {
    refs.uniFilters.hidden = true;
    refs.uniSubtitle.textContent = deptLabel + " — 0 partner universities";
    renderEmptyList(
      "No partner universities recorded",
      "No 2026–2027 Erasmus placements were found for " + deptLabel + "."
    );
  }

  function render(scoreState) {
    const department = App.state.department;
    App.dom.clearChildren(refs.uniFilters);
    App.dom.clearChildren(refs.uniList);

    if (!department) {
      renderNoDepartment();
      return;
    }

    const deptLabel = App.data.departmentLabel(department);
    const isEligible = scoreState.status === "eligible";
    const universities = App.data.universityResults(department, isEligible ? scoreState.result.total : 0);

    if (universities.length === 0) {
      renderNoUniversities(deptLabel);
      return;
    }

    refs.uniSubtitle.textContent =
      deptLabel + " — " + format.pluralize(universities.length, "partner university", "partner universities");

    if (isEligible) {
      renderFilters(universities, function (key) {
        App.state.uniFilter = key;
        render(scoreState);
        const active = refs.uniFilters.querySelector('[aria-pressed="true"]');
        if (active) active.focus({ preventScroll: true });
      });
    } else {
      App.state.uniFilter = "all";
      refs.uniFilters.hidden = true;
    }

    const visible = visibleUniversities(universities);
    if (visible.length === 0) {
      renderEmptyList(
        "No universities in this category",
        "Try another filter above or adjust your CGPA and English grades to explore more options."
      );
      return;
    }
    visible.forEach(function (item) {
      refs.uniList.appendChild(buildUniversityCard(item, scoreState.status));
    });
  }

  App.universities = {
    render: render
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
