// src/components/LegalHomeBox/rule.mjs: when the homepage box shows, its words, its date and where it goes.
import assert from 'node:assert/strict';
import test from 'node:test';
import {homeNotice} from '../../src/components/LegalHomeBox/rule.mjs';

const at = (day) => `${day}T20:00:00Z`; // noon in Pacific time
const says = (now, terms, privacy) => {
  const n = homeNotice({terms: terms && {changed: at(terms), url: 'T'}, privacy: privacy && {changed: at(privacy), url: 'P'}}, new Date(at(now)));
  return n && [n.rows.join(' / '), n.lastChanged, n.href];
};
const TERMS = 'IMPORTANT: Terms of Service updated';
const PRIVACY = 'IMPORTANT: Privacy Policy updated';
const BOTH = 'IMPORTANT: Terms of Service & / Privacy Policy Updated';

test('names what changed, gives the later date, and opens the Terms unless only the Privacy Policy changed', () => {
  assert.deepEqual(says('2026-12-28', '2026-12-27', '2026-12-28'), [BOTH, 'December 28, 2026', 'T']);
  assert.deepEqual(says('2027-02-10', '2027-02-01', '2026-09-01'), [TERMS, 'February 1, 2027', 'T']);
  assert.deepEqual(says('2027-02-10', '2026-09-01', '2027-02-01'), [PRIVACY, 'February 1, 2027', 'P']);
});

test('shows for 4 calendar months, for each document by itself', () => {
  assert.deepEqual(says('2027-04-26', '2026-12-27'), [TERMS, 'December 27, 2026', 'T']);
  assert.equal(says('2027-04-27', '2026-12-27'), null);
  assert.deepEqual(says('2027-04-27', '2026-12-27', '2026-12-28'), [PRIVACY, 'December 28, 2026', 'P']);
  assert.equal(says('2027-02-27', '2026-10-31')[0], TERMS);
  assert.equal(says('2027-02-28', '2026-10-31'), null); // October 31 + 4 months: the last day of February
});

test('days are Pacific days', () => {
  const n = homeNotice({terms: {changed: '2026-12-28T07:29:13Z', url: 'T'}}, new Date('2026-12-28T20:00:00Z'));
  assert.equal(n.lastChanged, 'December 27, 2026');
});

test('a missing or broken date hides that document only', () => {
  assert.equal(homeNotice(undefined), null);
  const now = new Date(at('2026-12-28'));
  assert.equal(homeNotice({terms: {changed: 'x', url: 'T'}}, now), null);
  assert.deepEqual(homeNotice({terms: {changed: 'x', url: 'T'}, privacy: {changed: at('2026-12-28'), url: 'P'}}, now).rows, [PRIVACY]);
});
