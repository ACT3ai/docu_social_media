// Ad click carry — the browser wiring. Spec: pm/ad_click_carry.mdx (shared design from ~/BGit/act3/docus_we_citizens, sign_up_cpa_io test 2026-12-08;
// ported for WeTheCitizens.social by sign_up_cpa_social 2026-12-08).
//
// On every route render: keep ?wtc_clid / ?wtc_ref from the address (core.carryOnLoad), then
// decorate every link to the WeTheCitizens.social app. One delegated capture listener on document
// rewrites a link again just before the browser follows it (links rendered after the last pass).
// All the logic lives in ./adClickCarry/core.mjs; this file only reads the browser and the config.
// Inert for a visitor with no wtc_* parameter and nothing kept: nothing written, no href changed.
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import siteConfig from '@generated/docusaurus.config';
import {carryOnLoad, decorateHref, normalizeBase, readRecord} from './adClickCarry/core.mjs';

const base = normalizeBase(siteConfig?.customFields?.wtcAppBaseUrl);

function env() {
  const e = {document, location: window.location, history: window.history, navigator: window.navigator};
  try {
    e.localStorage = window.localStorage;
  } catch {
    /* blocked */
  }
  try {
    e.sessionStorage = window.sessionStorage;
  } catch {
    /* blocked */
  }
  return e;
}

function decorateOne(a, rec) {
  try {
    const href = a.getAttribute('href');
    if (!href) return;
    const next = decorateHref(href, rec, base, window.location.href);
    if (next !== href) a.setAttribute('href', next);
  } catch {
    /* ignore */
  }
}

export function decorateAll(rec) {
  try {
    if (!rec && !base) return;
    document.querySelectorAll('a[href]').forEach((a) => decorateOne(a, rec));
  } catch {
    /* ignore */
  }
}

function onCapture(e) {
  try {
    if (e.type === 'keydown' && e.key !== 'Enter') return;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    const rec = readRecord(env());
    if (rec || base) decorateOne(a, rec);
  } catch {
    /* ignore */
  }
}

if (ExecutionEnvironment.canUseDOM) {
  try {
    for (const t of ['click', 'auxclick', 'contextmenu', 'keydown']) {
      document.addEventListener(t, onCapture, true);
    }
  } catch {
    /* ignore */
  }
}

export function onRouteDidUpdate() {
  if (!ExecutionEnvironment.canUseDOM) return;
  try {
    decorateAll(carryOnLoad(env()));
  } catch {
    /* never throw */
  }
}
