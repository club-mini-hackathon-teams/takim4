(function (root) {
  'use strict';

  function cgpaAfterFail(cgpa, gradedCredits, courseCredits) {
    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 4 ||
        !Number.isFinite(gradedCredits) || gradedCredits < 0 ||
        !Number.isFinite(courseCredits) || courseCredits < 0) {
      throw new RangeError('CGPA must be 0–4 and credits must be non-negative finite numbers.');
    }
    var totalCredits = gradedCredits + courseCredits;
    if (totalCredits === 0) return cgpa;
    // Keep two-decimal inputs in hundredths until the final division.
    var hundredths = Math.round(cgpa * 100);
    var scaled = hundredths / 100 === cgpa ? hundredths : cgpa * 100;
    return Math.round(scaled * gradedCredits / totalCredits) / 100;
  }

  function termOrder(term) {
    return term === 'Autumn' ? 0 : term === 'Spring' ? 1 : -1;
  }

  function before(a, b) {
    return a.year < b.year || (a.year === b.year && termOrder(a.term) < termOrder(b.term));
  }

  function creditsBefore(curriculum, year, term) {
    var total = 0;
    (curriculum && Array.isArray(curriculum.semesters) ? curriculum.semesters : []).forEach(function (semester) {
      if (before(semester, { year: year, term: term })) {
        (semester.courses || []).forEach(function (course) { total += course.credits == null ? 0 : course.credits; });
      }
    });
    return total;
  }

  function coursesIn(curriculum, year, term) {
    var semesters = curriculum && Array.isArray(curriculum.semesters) ? curriculum.semesters : [];
    var semester = semesters.find(function (item) { return item.year === year && item.term === term; });
    return semester && Array.isArray(semester.courses) ? semester.courses : [];
  }

  function dependents(curriculum, code) {
    var semesters = curriculum && Array.isArray(curriculum.semesters) ? curriculum.semesters : [];
    var courses = [];
    semesters.forEach(function (semester) {
      (semester.courses || []).forEach(function (course) {
        courses.push({ course: course, year: semester.year, term: semester.term });
      });
    });
    var found = new Set();
    var frontier = new Set([code]);
    var changed = true;
    while (changed) {
      changed = false;
      courses.forEach(function (entry) {
        var courseCode = entry.course.code;
        var required = entry.course.prerequisites || [];
        if (courseCode && !found.has(courseCode) && required.some(function (item) { return frontier.has(item); })) {
          found.add(courseCode);
          frontier.add(courseCode);
          changed = true;
        }
      });
    }
    return courses.filter(function (entry) { return entry.course.code !== code && found.has(entry.course.code); }).map(function (entry) {
      return { code: entry.course.code, name: entry.course.name, year: entry.year, term: entry.term };
    });
  }

  var api = { cgpaAfterFail: cgpaAfterFail, creditsBefore: creditsBefore, coursesIn: coursesIn, dependents: dependents };
  root.WhatIf = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
}(typeof globalThis !== 'undefined' ? globalThis : this));
