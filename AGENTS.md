# Working on BilPlan

These instructions apply to the whole repository.

## Run and verify

Open `index.html` in a browser. There is no build step or package installation.
Run `node tests/check.cjs` from the repository root and `git diff --check` before committing.
The Node checks cover scoring and placement statistics. For UI changes, also exercise these flows in a browser.

- At desktop and mobile widths, type `bilgisayar`, select a department with the keyboard and check the chart, filters and university list.
- Verify that 2.49 is ineligible, 2.50 meets the cutoff and 4.00 with two A+ grades scores 102.00. A CGPA of 3.50 with A and B should score 73.33.
- Check input and slider synchronization, reload persistence and Clear. Check keyboard focus, reduced motion and horizontal overflow.

## Code map

- `index.html` loads classic scripts in dependency order. Data files expose `PLACEMENTS` and `HISTORY`. Browser modules share `BilPlan` and `js/app.js` initializes the app.
- Keep scoring and statistics in `js/erasmus.js` usable from Node and the browser. Add regression cases in `tests/check.cjs` when changing calculations.
- Keep storage in `js/state.js`, form handling in `js/form.js` and `js/combobox.js`, and presentation in the corresponding view modules.
- Shared styles live in `css/style.css`. Historical charts use `css/history.css`. Keep the two-panel desktop view and mobile reading order usable without network access.

## Data and changes

Keep student identifiers out of the repository, including source sheets and test fixtures.
Distinguish missing years from zero placements. Historical ranges cannot establish acceptance odds.
For a new dataset, check year labels, grant rules, row-count assertions and the README together.

Follow `.editorconfig` and preserve Turkish characters. Keep commits focused and reversible.
Get approval before adding features beyond the requested scope.
