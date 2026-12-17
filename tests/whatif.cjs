'use strict';

const assert = require('node:assert');
const WhatIf = require('../js/whatif/logic.js');

assert.strictEqual(WhatIf.cgpaAfterFail(3.5, 60, 6), 3.18);
assert.strictEqual(WhatIf.cgpaAfterFail(3.5, 0, 0), 3.5);
assert.throws(() => WhatIf.cgpaAfterFail(4.1, 10, 3), RangeError);
assert.throws(() => WhatIf.cgpaAfterFail(3, -1, 3), RangeError);
assert.throws(() => WhatIf.cgpaAfterFail(3, 1, Infinity), RangeError);

assert.strictEqual(WhatIf.cgpaAfterFail(2.50, 97, 3), 2.43);
assert.strictEqual(WhatIf.cgpaAfterFail(2.49, 97, 3), 2.42);

const curriculum = { semesters: [
  { year: 1, term: 'Autumn', courses: [{ code: 'A', name: 'Alpha', credits: 3 }, { code: 'B', name: 'Beta', credits: null }] },
  { year: 1, term: 'Spring', courses: [{ code: 'C', name: 'Gamma', credits: 4, prerequisites: ['A'] }] },
  { year: 2, term: 'Autumn', courses: [{ code: 'D', name: 'Delta', credits: 5, prerequisites: ['C'] }] },
  { year: 2, term: 'Spring', courses: [
    { code: 'E', name: 'Epsilon', prerequisites: ['D', 'F'] },
    { code: 'F', name: 'Phi', prerequisites: ['E'] }
  ] }
] };

assert.strictEqual(WhatIf.creditsBefore(curriculum, 1, 'Spring'), 3);
assert.strictEqual(WhatIf.creditsBefore(curriculum, 2, 'Autumn'), 7);
assert.deepStrictEqual(WhatIf.coursesIn(curriculum, 1, 'Spring'), curriculum.semesters[1].courses);
assert.deepStrictEqual(WhatIf.coursesIn(curriculum, 9, 'Autumn'), []);
assert.deepStrictEqual(WhatIf.dependents(curriculum, 'A').map(x => x.code), ['C', 'D', 'E', 'F']);
assert.deepStrictEqual(WhatIf.dependents(curriculum, 'E').map(x => x.code), ['F']);

console.log('whatif tests passed');
