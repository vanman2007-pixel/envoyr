import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findSimilar } from './similarity.js';
import { validateIssue } from './validate.js';

const bug = { title: 'Login crashes', description: 'App crashes on login with Google' };

test('flags a repeat as a possible duplicate', () => {
  const [m] = findSimilar(bug, [{ _id: 1, ...bug }]);
  assert.equal(m.possibleDuplicate, true);
});

test('ignores unrelated issues', () => {
  assert.deepEqual(findSimilar(bug, [{ _id: 2, title: 'Dark mode', description: 'Colours look wrong' }]), []);
});

test('rejects a non-GitHub URL', () => {
  assert.equal(validateIssue({ ...bug, repoUrl: 'http://evil.test/x' }).errors.length, 1);
});
