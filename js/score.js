/* Score evaluation and the "Your Erasmus Score" card. */
(function (App) {
  "use strict";

  const refs = App.refs;
  const format = App.format;
  const MIN_CGPA = 2.5;
  const ticks = document.getElementById("ticks");
  const sweep = document.getElementById("sweep");
  for (let i = 0; i <= 102; i++) {
    const tick = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const major = i % 17 === 0;
    tick.setAttribute("d", major ? "M45 160h65" : "M45 160h22");
    tick.setAttribute("transform", "rotate(" + (180 * i / 102) + " 200 160)");
    if (major) tick.setAttribute("class", "major");
    ticks.appendChild(tick);
  }

  /*
   * Returns { status, error, cgpaNum, result, eng101Pts, eng102Pts } where status is
   * "empty" (no CGPA), "invalid", "ineligible" (CGPA < 2.50) or "eligible".
   */
  function evaluate(state, hasBadInput) {
    const scoreState = {
      status: "invalid",
      error: "",
      cgpaNum: null,
      result: null,
      eng101Pts: App.data.pointsForGrade(state.eng101),
      eng102Pts: App.data.pointsForGrade(state.eng102)
    };
    const raw = state.cgpa.trim();

    if (hasBadInput) {
      scoreState.error = "Enter a valid number between 0.00 and 4.00.";
    } else if (raw === "") {
      scoreState.status = "empty";
    } else {
      scoreState.cgpaNum = Number(raw);
      if (Math.round(scoreState.cgpaNum * 100) / 100 !== scoreState.cgpaNum) {
        scoreState.error = "Use at most two decimal places for CGPA.";
      } else {
        applyComputedScore(scoreState, state);
      }
    }
    return scoreState;
  }

  function applyComputedScore(scoreState, state) {
    try {
      scoreState.result = App.data.computeScore(
        scoreState.cgpaNum,
        state.eng101 || "Other",
        state.eng102 || "Other"
      );
      scoreState.status = scoreState.result.eligible ? "eligible" : "ineligible";
    } catch (_) {
      scoreState.error = "CGPA must be between 0.00 and 4.00.";
    }
  }

  // --- Rendering ---

  function renderCgpaError(error) {
    refs.cgpaError.textContent = error;
    refs.cgpaError.hidden = !error;
    if (error) {
      refs.cgpaInput.setAttribute("aria-invalid", "true");
    } else {
      refs.cgpaInput.removeAttribute("aria-invalid");
    }
  }

  function renderEnglishPoints(scoreState) {
    const state = App.state;
    refs.ptsEng101.textContent = format.score(scoreState.eng101Pts);
    refs.ptsEng101Grade.textContent = state.eng101 ? "grade " + state.eng101 : "not selected";
    refs.ptsEng102.textContent = format.score(scoreState.eng102Pts);
    refs.ptsEng102Grade.textContent = state.eng102 ? "grade " + state.eng102 : "not selected";
  }

  function setTotal(text, isIneligible) {
    refs.scoreCard.classList.toggle("is-ineligible", isIneligible);
    refs.scoreTotal.textContent = text;
    refs.scoreCap.hidden = isIneligible;
  }

  function setBadge(modifier, text) {
    refs.eligibilityBadge.className = "status-pill " + modifier;
    refs.eligibilityBadge.textContent = text;
  }

  function setBanner(message) {
    refs.ineligibleBanner.hidden = !message;
    refs.ineligibleBanner.textContent = message;
  }

  function setComposition(gpaPoints, englishPoints) {
    refs.compGpa.style.width = format.scoreToPercent(gpaPoints) + "%";
    refs.compEng.style.width = format.scoreToPercent(englishPoints) + "%";
  }

  function renderPending(scoreState) {
    setTotal(format.EMPTY, false);
    refs.ptsGpa.textContent = format.EMPTY;
    setBadge("pill-neutral", scoreState.status === "invalid" ? "Invalid CGPA" : "Enter CGPA");
    setBanner("");
    setComposition(0, scoreState.eng101Pts + scoreState.eng102Pts);
  }

  function renderIneligible(scoreState) {
    const gap = Math.max(0, MIN_CGPA - scoreState.cgpaNum);
    setTotal("Not eligible", true);
    refs.ptsGpa.textContent = format.score(scoreState.result.gpaPoints);
    setBadge("pill-ineligible", "Below 2.50 CGPA");
    setBanner(
      "Bilkent requires a minimum CGPA of 2.50 to apply for Erasmus. You need +" +
        gap.toFixed(2) +
        " CGPA to meet the eligibility threshold."
    );
    setComposition(0, 0);
  }

  function renderEligible(result) {
    setTotal(format.score(result.total), false);
    refs.ptsGpa.textContent = format.score(result.gpaPoints);
    setBadge("pill-eligible", "Eligible to apply");
    setBanner("");
    setComposition(result.gpaPoints, result.englishPoints);
  }

  function render(scoreState) {
    const total = scoreState.status === "eligible" ? scoreState.result.total : 0;
    sweep.style.strokeDashoffset = String(102 - total);
    renderCgpaError(scoreState.error);
    renderEnglishPoints(scoreState);
    if (scoreState.status === "eligible") {
      renderEligible(scoreState.result);
    } else if (scoreState.status === "ineligible") {
      renderIneligible(scoreState);
    } else {
      renderPending(scoreState);
    }
  }

  App.score = {
    evaluate: evaluate,
    render: render
  };
})(globalThis.BilPlan = globalThis.BilPlan || {});
