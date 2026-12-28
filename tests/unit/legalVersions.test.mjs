// Version numbers of the legal documents: site/pages/consumer/{terms,privacy}.yaml and internal/scripts/legal_versions.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {agreeModified, bumped, compare, DOCUMENTS, next, numbers, parse, problem, sha256, stamp} from '../../internal/scripts/legal_versions.mjs';

const read = (f) => fs.readFileSync(new URL(`../../site/pages/consumer/${f}`, import.meta.url), 'utf8');
const yaml = (o = {}) => {
  const y = {document: 'terms_of_service', version: '2.0.2', last_modified: '2026-12-23T02:18:04-08:00', sha256: sha256('text'), agree_version: '2.0.0', agree_modified: '2026-12-23T02:18:04-08:00', ...o};
  return `# about\n${Object.entries(y).map(([k, v]) => `${k}: "${v}"`).join('\n')}\n`;
};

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
  assert.equal(problem('terms', yaml(), 'text'), '');
  assert.match(problem('terms', yaml(), 'text, changed'), /license\.mdx changed and terms\.yaml did not/);
  // Only the sha256 was edited by hand: the published version gives it away.
  assert.match(problem('terms', yaml({sha256: sha256('text, changed')}), 'text, changed', yaml()), /needs a new version/);
  assert.equal(problem('terms', yaml({version: '2.0.3', sha256: sha256('text, changed')}), 'text, changed', yaml()), '');
  assert.match(problem('terms', yaml({version: '2.0.1'}), 'text', yaml()), /lower than 2\.0\.2/);
  assert.equal(problem('terms', yaml(), 'text', '<html>not found</html>'), '');
});

test('a material or urgent change moves the date the homepage box counts from, a small one does not', () => {
  const now = new Date('2027-02-03T04:05:06Z');
  const before = '2026-12-23T02:18:04-08:00';
  assert.equal(agreeModified(bumped(yaml(), 'new', 'non_material', now), 'x'), before);
  for (const kind of ['material', 'urgent']) assert.equal(agreeModified(bumped(yaml(), 'new', kind, now), 'x'), stamp(now));
  assert.match(problem('terms', yaml({version: '3.0.0'}), 'text'), /agree_version/);
  assert.match(problem('terms', yaml({agree_modified: 'soon'}), 'text'), /agree_modified/);
});

test('a malformed file is refused', () => {
  for (const [o, why] of [
    [{document: 'privacy_policy'}, /document/],
    [{version: '2.0'}, /three numbers/],
    [{last_modified: 'yesterday'}, /last_modified/],
    [{last_modified: '2026-13-45T00:00:00Z'}, /last_modified/],
  ])
    assert.match(problem('terms', yaml(o), 'text'), why);
});

test('bump writes the number, the date and the sha256, and keeps the comments', () => {
  const now = new Date('2027-02-03T04:05:06Z');
  const out = bumped(read('privacy.yaml'), 'new text', 'urgent', now);
  assert.deepEqual(parse(out), {document: 'privacy_policy', version: next(parse(read('privacy.yaml')).version, 'urgent'), lastModified: stamp(now), sha256: sha256('new text')});
  assert.equal(Date.parse(stamp(now)), now.getTime());
  assert.equal(out.split('\n').filter((l) => l.startsWith('#')).length, read('privacy.yaml').split('\n').filter((l) => l.startsWith('#')).length);
  assert.equal(problem('privacy', out, 'new text'), '');
});
