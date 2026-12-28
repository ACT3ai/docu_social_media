// The version numbers of the two legal documents: site/pages/consumer/{terms,privacy}.yaml, published beside the pages
// at https://m.wecitizens.social/consumer/{terms,privacy}.yaml. WeTheCitizens.social, WeTheCitizens.tv, the Ad Center
// and finance read them from there and decide from them whether to ask people to agree again.
//
//   node internal/scripts/legal_versions.mjs check              every yaml belongs to the text beside it (runs before each build)
//   node internal/scripts/legal_versions.mjs check --published  the same, and against what the site serves now (runs before each deploy)
//   node internal/scripts/legal_versions.mjs bump <terms|privacy> <material|urgent|non_material>
//                                                                after every change of the text: new number, date and sha256,
//                                                                also in the lines at the top of the text
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const SITE = 'https://m.wecitizens.social/consumer/';
export const DOCUMENTS = {
  terms: {yaml: 'terms.yaml', text: 'license.mdx', document: 'terms_of_service'},
  privacy: {yaml: 'privacy.yaml', text: 'privacy.mdx', document: 'privacy_policy'},
};
/** What the build copies to /consumer/ (internal/plugins/legalSource.mjs). */
export const PUBLISHED_FILES = Object.values(DOCUMENTS).flatMap((d) => [d.yaml, d.text]);
const KINDS = ['material', 'urgent', 'non_material'];

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const field = (src, key) => src.match(new RegExp(`^${key}: "?([^"\\n#]*?)"?\\s*(?:#.*)?$`, 'm'))?.[1] ?? '';

/** When people last had to agree to the document; the homepage box shows for 4 months after it. Throws when it does not fit. */
export function agreeModified(src, file) {
  const [version, agree] = [numbers(field(src, 'version')), numbers(field(src, 'agree_version'))];
  if (!version || !agree || agree[0] !== version[0] || agree[1] !== version[1] || agree[2] > version[2])
    throw new Error(`${file}: agree_version must be the version that last raised the material or urgent number`);
  const date = field(src, 'agree_modified');
  if (Number.isNaN(Date.parse(date))) throw new Error(`${file}: agree_modified is not a date`);
  return date;
}

export function parse(src) {
  return {
    document: field(src, 'document'),
    version: field(src, 'version'),
    lastModified: field(src, 'last_modified'),
    sha256: field(src, 'sha256'),
  };
}

/** The three numbers, or null when it is not {material}.{urgent}.{non_material}. */
export function numbers(version) {
  const m = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/.exec(version);
  return m && m.slice(1).map(Number);
}

export function compare(a, b) {
  const [x, y] = [numbers(a), numbers(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

/** "December 27, 2026" in Pacific time, the day every visitor reads (also the homepage box). */
const longDay = (at) => new Intl.DateTimeFormat('en-US', {dateStyle: 'long', timeZone: 'America/Los_Angeles'}).format(new Date(at));

/** The text with the version lines at its top as its yaml has them, so no date in a document is typed by hand. */
export function stamped(yamlSource, text) {
  const y = parse(yamlSource);
  let out = String(text);
  for (const [label, version, at] of [
    ['Version', y.version, y.lastModified],
    ['Last material or urgent change', `version ${field(yamlSource, 'agree_version')}`, field(yamlSource, 'agree_modified')],
  ]) {
    const line = new RegExp(`^\\*\\*${label}:\\*\\* .*$`, 'm');
    if (!line.test(out)) throw new Error(`the text has no line "**${label}:** ..."`);
    out = out.replace(line, `**${label}:** ${version} (${longDay(at)})`);
  }
  return out;
}

/** A higher number puts the ones to the right of it back to zero. */
export function next(version, kind) {
  const [material, urgent, nonMaterial] = numbers(version);
  if (kind === 'material') return `${material + 1}.0.0`;
  if (kind === 'urgent') return `${material}.${urgent + 1}.0`;
  if (kind === 'non_material') return `${material}.${urgent}.${nonMaterial + 1}`;
  throw new Error(`what kind of change: ${KINDS.join(', ')}`);
}

/** Why a yaml may not be published with this text beside it; '' when it may. `live` is the yaml the site serves now. */
export function problem(name, yamlSource, text, live) {
  const y = parse(yamlSource);
  const {yaml, text: file, document} = DOCUMENTS[name];
  if (y.document !== document) return `${yaml}: document must be ${document}`;
  if (!numbers(y.version)) return `${yaml}: version must be three numbers, {material}.{urgent}.{non_material}`;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/.test(y.lastModified) || Number.isNaN(Date.parse(y.lastModified)))
    return `${yaml}: last_modified must be a date and time with a time zone`;
  if (y.sha256 !== sha256(text))
    return `${file} changed and ${yaml} did not. Decide what kind of change it is, then run: node internal/scripts/legal_versions.mjs bump ${name} <${KINDS.join('|')}>`;
  try {
    agreeModified(yamlSource, yaml);
    if (stamped(yamlSource, text) !== String(text)) return `${file}: the version lines at its top are not those of ${yaml}; the bump command writes them`;
  } catch (err) {
    return err.message;
  }
  const now = live && parse(live);
  if (!now || !numbers(now.version)) return '';
  if (compare(y.version, now.version) < 0) return `${yaml}: version ${y.version} is lower than ${now.version}, which is published`;
  if (y.version === now.version && y.sha256 !== now.sha256)
    return `${file} is not the text published as version ${now.version}. A changed text needs a new version: node internal/scripts/legal_versions.mjs bump ${name} <${KINDS.join('|')}>`;
  return '';
}

const pad = (n) => String(n).padStart(2, '0');

/** The local time with its offset, to the second. */
export function stamp(d) {
  const off = -d.getTimezoneOffset();
  const at = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  return `${at}${off < 0 ? '-' : '+'}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
}

/** The new yaml and the text with its version lines. */
export function bumped(yamlSource, text, kind, now) {
  const version = next(parse(yamlSource).version, kind);
  const asks = kind !== 'non_material';
  const yaml = yamlSource
    .replace(/^agree_version: .*$/m, (line) => (asks ? `agree_version: "${version}"` : line))
    .replace(/^agree_modified: .*$/m, (line) => (asks ? `agree_modified: "${stamp(now)}"` : line))
    .replace(/^version: .*$/m, `version: "${version}"`)
    .replace(/^last_modified: .*$/m, `last_modified: "${stamp(now)}"`);
  const newText = stamped(yaml, text);
  return {yaml: yaml.replace(/^sha256: .*$/m, `sha256: "${sha256(newText)}"`), text: newText};
}

const dir = new URL('../../site/pages/consumer/', import.meta.url);

/** null when the site has no such file yet or cannot be reached: a build never waits on the old site. */
async function published(file) {
  try {
    const r = await fetch(SITE + file, {signal: AbortSignal.timeout(15_000)});
    if (r.ok) return await r.text();
    console.warn(`${SITE + file}: ${r.status}, not compared`);
  } catch (err) {
    console.warn(`${SITE + file}: ${err.message}, not compared`);
  }
  return null;
}

async function main([command, name, kind]) {
  if (command === 'bump') {
    if (!DOCUMENTS[name] || !KINDS.includes(kind)) throw new Error(`bump <${Object.keys(DOCUMENTS).join('|')}> <${KINDS.join('|')}>`);
    const path = new URL(DOCUMENTS[name].yaml, dir);
    const textPath = new URL(DOCUMENTS[name].text, dir);
    const out = bumped(fs.readFileSync(path, 'utf8'), fs.readFileSync(textPath, 'utf8'), kind, new Date());
    fs.writeFileSync(textPath, out.text);
    fs.writeFileSync(path, out.yaml);
    console.log(`${DOCUMENTS[name].yaml}: version ${parse(out.yaml).version}`);
    return;
  }
  if (command !== 'check') throw new Error('check [--published] | bump <terms|privacy> <material|urgent|non_material>');
  let bad = 0;
  for (const [key, d] of Object.entries(DOCUMENTS)) {
    const live = name === '--published' ? await published(d.yaml) : null;
    const why = problem(key, fs.readFileSync(new URL(d.yaml, dir), 'utf8'), fs.readFileSync(new URL(d.text, dir)), live);
    if (why) bad++;
    console[why ? 'error' : 'log'](why || `${d.yaml}: ok`);
  }
  if (bad) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
