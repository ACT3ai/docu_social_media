// The two legal documents: the version they print, working section numbers, and none of the statements that were untrue.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import GithubSlugger from 'github-slugger';
import {parse} from '../../internal/scripts/legal_versions.mjs';
import {scrollFor} from '../../src/clientModules/tocFollow/scrollFor.mjs';
import {isEmbedded} from '../../src/clientModules/embedded/isEmbedded.mjs';

const read = (p) => fs.readFileSync(new URL(`../../site/pages/${p}`, import.meta.url), 'utf8');
const docs = {terms: read('consumer/license.mdx'), privacy: read('consumer/privacy.mdx')};
const yaml = {terms: read('consumer/terms.yaml'), privacy: read('consumer/privacy.yaml')};
const printed = (s) => s.match(/^\*\*Version:\*\* (\d+\.\d+\.\d+) \(([A-Z][a-z]+ \d{1,2}, \d{4})\)$/m);
const longDate = (iso) => new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', {dateStyle: 'long', timeZone: 'UTC'});
const sections = (s) => [...s.matchAll(/^## (\d+)\. (.+)$/gm)].map((m) => ({n: Number(m[1]), text: `${m[1]}. ${m[2]}`}));

test('each document prints the number and the date of its version file', () => {
  for (const [name, src] of Object.entries(docs)) {
    const [, number, date] = printed(src) ?? [];
    const y = parse(yaml[name]);
    assert.equal(number, y.version, name);
    assert.equal(date, longDate(y.lastModified), name);
  }
});

for (const [name, src] of Object.entries(docs)) {
  test(`${name}: sections are numbered in order and the table of contents links to each`, () => {
    const list = sections(src);
    list.forEach((s, i) => assert.equal(s.n, i + 1, s.text));
    const slugger = new GithubSlugger();
    const slugs = [...src.matchAll(/^#{1,6} (.+)$/gm)].map((m) => slugger.slug(m[1]));
    const toc = [...src.matchAll(/^\d+\. \[.+?\]\(#(.+?)\)$/gm)].map((m) => m[1]);
    assert.equal(toc.length, list.length);
    toc.forEach((slug) => assert.ok(slugs.includes(slug), slug));
  });

  test(`${name}: every Section it points to exists, down to the paragraph`, () => {
    const count = sections(src).length;
    const body = Object.fromEntries(src.split(/^## (?=\d+\. )/m).slice(1).map((b) => [parseInt(b, 10), b]));
    for (const m of src.matchAll(/\bSections? (\d+)(?:\(([a-z])\))?/g)) {
      if (m[1] === '230') continue; // the statute, 47 U.S.C. § 230
      const at = src.slice(m.index, m.index + 40);
      if (/of the Terms/.test(at)) continue;
      assert.ok(Number(m[1]) <= count, at);
      if (m[2]) assert.ok(body[m[1]].includes(`\n(${m[2]}) `), at);
    }
  });

  test(`${name}: old names, places and untrue promises stay out`, () => {
    for (const bad of [/JFK/i, /WeCitizens Social/, /Delaware/, /San Francisco/, /thirteen \(13\)/, /do not custody/i,
      /do not have (access to the )?plaintext/i, /\$39\.99/, /LEGAL REVIEW|TO BE CONFIRMED/, /privacy\/(request|metrics|export-schema)/]) {
      assert.doesNotMatch(src, bad);
    }
  });
}

test('the fork license is the standard MIT text, and nothing still names the old agreement', () => {
  const license = read('fork/license.mdx');
  const mit = license.split('\n').filter((l) => l.startsWith('>')).map((l) => l.slice(1).trim()).join(' ').replace(/\s+/g, ' ').trim();
  assert.match(mit, /^MIT License Copyright \(c\) 2026 ACT 3 AI, Inc\. Permission is hereby granted, free of charge, to any person obtaining a copy/);
  assert.match(mit, /The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software\./);
  assert.match(mit, /ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE\.$/);
  assert.ok(!fs.existsSync(new URL('../../site/pages/fork/privacy.mdx', import.meta.url)));
  const all = docs.terms + docs.privacy + fs.readFileSync(new URL('../../docusaurus.config.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(all, /Fork Operator|fork\/privacy|source-available/i);
});

test('the embedded view is only for frames', () => {
  const top = {};
  top.self = top.top = top;
  assert.equal(isEmbedded(top), false);
  assert.equal(isEmbedded({self: {}, top: {}}), true);
  assert.equal(isEmbedded({get self() { throw new Error('denied'); }}), true);
});

test('the contents list marks the section being read, and the plain link color does not hide it', () => {
  const css = fs.readFileSync(new URL('../../internal/css/custom.css', import.meta.url), 'utf8');
  const color = (sel) => css.match(new RegExp(`(?:^|\\n)${sel}(?:,[^{]*)? \\{[^}]*?\\bcolor: ([^;]+);`))?.[1];
  assert.ok(color('\\.table-of-contents__link'));
  assert.ok(color('\\.table-of-contents__link--active'));
  assert.notEqual(color('\\.table-of-contents__link'), color('\\.table-of-contents__link--active'));
});

test('the contents list scrolls only when the section being read is out of its view', () => {
  const list = {top: 100, bottom: 500};
  assert.equal(scrollFor(list, {top: 100, bottom: 140}), 0);
  assert.equal(scrollFor(list, {top: 780, bottom: 820}), 500);
  assert.equal(scrollFor(list, {top: -120, bottom: -80}), -400);
});

test('the one Terms file holds the election ad rules and the copyright agent; the old pages only point to it', () => {
  assert.match(docs.terms, /election Ad may not run until we approve it in writing/);
  assert.match(docs.terms, /Attn: Copyright Agent\n> 16430 NE 50th St, Redmond, WA 98052, USA/);
  assert.doesNotMatch(docs.terms + docs.privacy, /address on record/);
  const slugger = new GithubSlugger();
  const slugs = [...docs.terms.matchAll(/^#{1,6} (.+)$/gm)].map((m) => slugger.slug(m[1]));
  for (const f of ['ads/political', 'copyright']) {
    assert.ok(!fs.existsSync(new URL(`../../site/pages/consumer/${f}.mdx`, import.meta.url)), f);
    const html = fs.readFileSync(new URL(`../../site/static/consumer/${f}/index.html`, import.meta.url), 'utf8');
    assert.ok(slugs.includes(html.match(/url=\/consumer\/license\/#([^"]+)"/)[1]), f);
  }
});
