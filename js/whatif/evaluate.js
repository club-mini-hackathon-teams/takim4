/* Pure failure-scenario evaluation combining WhatIf logic and Erasmus scoring. */
(function (App) {
  "use strict";

  const fmt = App.format;

  function computeAfterCgpa(profile, course) {
    const noCgpaEffect = course.credits == null || course.credits <= 0;
    if (!profile.cgpaValid || (!noCgpaEffect && !profile.creditsValid)) {
      return { ready: false, noCgpaEffect: noCgpaEffect, afterCgpa: null, afterCredits: null };
    }
    if (noCgpaEffect) {
      return {
        ready: true,
        noCgpaEffect: true,
        afterCgpa: profile.cgpa,
        afterCredits: profile.gradedCredits
      };
    }
    try {
      const afterCgpa = globalThis.WhatIf.cgpaAfterFail(
        profile.cgpa,
        profile.gradedCredits,
        course.credits
      );
      return {
        ready: true,
        noCgpaEffect: false,
        afterCgpa: afterCgpa,
        afterCredits: profile.gradedCredits + course.credits
      };
    } catch (_) {
      return { ready: false, noCgpaEffect: false, afterCgpa: null, afterCredits: null };
    }
  }

  function computeErasmusPair(profile, cgpaEval) {
    if (!cgpaEval.ready) {
      return { before: null, after: null, transition: "pending" };
    }
    const eng101 = profile.eng101 || "Other";
    const eng102 = profile.eng102 || "Other";
    const before = globalThis.Erasmus.computeScore(profile.cgpa, eng101, eng102);
    const after = globalThis.Erasmus.computeScore(cgpaEval.afterCgpa, eng101, eng102);

    let transition = "stayed-eligible";
    if (before.eligible && !after.eligible) {
      transition = "dropped-below";
    } else if (!before.eligible && !after.eligible) {
      transition = "already-ineligible";
    }
    return { before: before, after: after, transition: transition };
  }

  function findDependents(curriculum, course) {
    if (!curriculum || !course.code || !globalThis.WhatIf) return [];
    return globalThis.WhatIf.dependents(curriculum, course.code);
  }

  function isSelectedEnglishCourse(course, profile) {
    if (course.code === "ENG 101" && profile.eng101) return "ENG 101";
    if (course.code === "ENG 102" && profile.eng102) return "ENG 102";
    return null;
  }

  function buildNextStep(course, cgpaEval, erasmusEval, dependents) {
    const label = fmt.courseHeadline(course);
    if (cgpaEval.noCgpaEffect) {
      return "Confirm retake rules, ECTS progress, and graduation requirements for " +
        label + " with your academic advisor and check the official catalog.";
    }
    if (erasmusEval.transition === "dropped-below") {
      return "Talk to your academic advisor promptly about withdrawal deadlines, summer school retakes, " +
        "or workload options before your estimated CGPA slips below the 2.50 Erasmus cutoff.";
    }
    if (dependents.length > 0) {
      const firstDep = dependents[0].code || dependents[0].name;
      const more = dependents.length > 1 ? " and " + (dependents.length - 1) + " other course(s)" : "";
      return "Ask your advisor whether retaking " + label +
        " in summer school or the next term can keep " + firstDep + more + " from shifting back.";
    }
    if (!cgpaEval.ready) {
      return "Enter your current CGPA and graded credits in your profile to estimate CGPA and Erasmus effects, " +
        "then confirm graduation impact with your academic advisor.";
    }
    if (erasmusEval.transition === "already-ineligible") {
      return "Meet with your academic advisor to plan a retake strategy and map out how future grades can bring your CGPA back to 2.50.";
    }
    return "Double-check unlisted prerequisites in the Bilkent catalog and confirm your retake plan and graduation timeline with your academic advisor.";
  }

  function evaluate(curriculum, semesterKey, course, profile) {
    const cgpaEval = computeAfterCgpa(profile, course);
    const erasmusEval = computeErasmusPair(profile, cgpaEval);
    const dependents = findDependents(curriculum, course);
    const cgpaDelta = cgpaEval.ready ? cgpaEval.afterCgpa - profile.cgpa : null;
    const scoreDelta = erasmusEval.before && erasmusEval.after && erasmusEval.after.eligible
      ? erasmusEval.after.total - erasmusEval.before.total
      : null;

    return {
      curriculum: curriculum,
      semesterKey: semesterKey,
      course: course,
      profile: profile,
      ready: cgpaEval.ready,
      noCgpaEffect: cgpaEval.noCgpaEffect,
      beforeCgpa: profile.cgpa,
      afterCgpa: cgpaEval.afterCgpa,
      cgpaDelta: cgpaDelta,
      beforeCredits: profile.gradedCredits,
      afterCredits: cgpaEval.afterCredits,
      beforeErasmus: erasmusEval.before,
      afterErasmus: erasmusEval.after,
      scoreDelta: scoreDelta,
      transition: erasmusEval.transition,
      englishOverlap: isSelectedEnglishCourse(course, profile),
      dependents: dependents,
      nextStep: buildNextStep(course, cgpaEval, erasmusEval, dependents)
    };
  }

  App.evaluate = evaluate;
})(globalThis.BilPlanWhatIf = globalThis.BilPlanWhatIf || {});
