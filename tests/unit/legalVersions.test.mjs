// Version numbers of the legal documents: site/pages/consumer/{terms,privacy}.yaml and internal/scripts/legal_versions.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {agreeModified, bumped, compare, DOCUMENTS, next, numbers, parse, problem, sha256, stamp, stamped} from '../../internal/scripts/legal_versions.mjs';

const read = (f) => fs.readFileSync(new URL(`../../site/pages/consumer/${f}`, import.meta.url), 'utf8');
const yaml = (o = {}) => {
  const y = {document: 'terms_of_service', version: '2.0.2', last_modified: '2026-12-23T02:18:04-08:00', sha256: sha256(TEXT), agree_version: '2.0.0', agree_modified: '2026-12-23T02:18:04-08:00', ...o};
  return `# about\n${Object.entries(y).map(([k, v]) => `${k}: "${v}"`).join('\n')}\n`;
};

const doc = (version, at, agree, agreeAt, body = 'text') => `**Version:** ${version} (${at})\n\n**Last material or urgent change:** version ${agree} (${agreeAt})\n\n${body}\n`;
const TEXT = doc('2.0.2', 'December 23, 2026', '2.0.0', 'December 23, 2026');
const CHANGED = doc('2.0.2', 'December 23, 2026', '2.0.0', 'December 23, 2026', 'text, changed');
const CHANGED_3 = CHANGED.replace('2.0.2', '2.0.3');

test('the published files belong to the texts beside them', () => {
  for (const [name, d] of Object.entries(DOCUMENTS)) assert.equal(problem(name, read(d.yaml), read(d.text)), '');
});

test('a higher number puts the ones to its right back to zero', () => {
  assert.equal(next('2.3.4', 'material'), '3.0.0');
  assert.equal(next('2.3.4', 'urgent'), '2.4.0');
  assert.equal(next('2.3.4', 'non_material'), '2.3.5');
  assert.throws(() => next('2.3.4', 'big'));
});

test('versions compare as numbers, never as text', () => {
  assert.ok(compare('2.0.10', '2.0.9') > 0);
  assert.ok(compare('10.0.0', '9.9.9') > 0);
  assert.equal(compare('2.0.2', '2.0.2'), 0);
  for (const v of ['', '2.0', '2.0.2.1', 'v2.0.2', '2.0.02', '2026-12-23', '-1.0.0']) assert.equal(numbers(v), null, v);
});

test('a changed text without a new version is refused', () => {
  assert.equal(problem('terms', yaml(), TEXT), '');
  assert.match(problem('terms', yaml(), CHANGED), /license\.mdx changed and terms\.yaml did not/);
  // Only the sha256 was edited by hand: the published version gives it away.
  assert.match(problem('terms', yaml({sha256: sha256(CHANGED)}), CHANGED, yaml()), /needs a new version/);
  assert.equal(problem('terms', yaml({version: '2.0.3', sha256: sha256(CHANGED_3)}), CHANGED_3, yaml()), '');
  assert.match(problem('terms', yaml({version: '2.0.1', sha256: sha256(TEXT.replace('2.0.2', '2.0.1'))}), TEXT.replace('2.0.2', '2.0.1'), yaml()), /lower than 2\.0\.2/);
  assert.equal(problem('terms', yaml(), TEXT, '<html>not found</html>'), '');
});

test('a material or urgent change moves the date the homepage box counts from, a small one does not', () => {
  const now = new Date('2027-02-03T04:05:06Z');
  const before = '2026-12-23T02:18:04-08:00';
  assert.equal(agreeModified(bumped(yaml(), TEXT, 'non_material', now).yaml, 'x'), before);
  for (const kind of ['material', 'urgent']) assert.equal(agreeModified(bumped(yaml(), TEXT, kind, now).yaml, 'x'), stamp(now));
  assert.match(problem('terms', yaml({version: '3.0.0'}), TEXT), /agree_version/);
  assert.match(problem('terms', yaml({agree_modified: 'soon'}), TEXT), /agree_modified/);
});

test('a malformed file is refused', () => {
  for (const [o, why] of [
    [{document: 'privacy_policy'}, /document/],
    [{version: '2.0'}, /three numbers/],
    [{last_modified: 'yesterday'}, /last_modified/],
    [{last_modified: '2026-13-45T00:00:00Z'}, /last_modified/],
  ])
    assert.match(problem('terms', yaml(o), TEXT), why);
});

test('bump writes the number, the date and the sha256, and keeps the comments', () => {
  const now = new Date('2027-02-03T04:05:06Z');
  const {yaml: out, text} = bumped(read('privacy.yaml'), read('privacy.mdx'), 'urgent', now);
  assert.deepEqual(parse(out), {document: 'privacy_policy', version: next(parse(read('privacy.yaml')).version, 'urgent'), lastModified: stamp(now), sha256: sha256(text)});
  assert.equal(Date.parse(stamp(now)), now.getTime());
  assert.equal(out.split('\n').filter((l) => l.startsWith('#')).length, read('privacy.yaml').split('\n').filter((l) => l.startsWith('#')).length);
  assert.equal(problem('privacy', out, text), '');
});

test('bump writes the version lines of the text, and a small change leaves the date of the last material one alone', () => {
  const big = bumped(yaml(), TEXT, 'material', new Date('2027-02-03T04:05:06Z')); // still February 2 in Pacific time
  assert.equal(big.text, doc('3.0.0', 'February 2, 2027', '3.0.0', 'February 2, 2027'));
  const small = bumped(big.yaml, big.text, 'non_material', new Date('2027-03-10T20:00:00Z'));
  assert.equal(small.text, doc('3.0.1', 'March 10, 2027', '3.0.0', 'February 2, 2027'));
  assert.equal(problem('terms', small.yaml, small.text), '');
});

test('version lines that differ from the yaml, or are missing, are refused', () => {
  const wrong = TEXT.replace('2.0.0', '1.0.0');
  assert.match(problem('terms', yaml({sha256: sha256(wrong)}), wrong), /version lines/);
  assert.match(problem('terms', yaml({sha256: sha256('text')}), 'text'), /no line/);
  assert.throws(() => stamped(yaml(), 'text'), /no line/);
});
