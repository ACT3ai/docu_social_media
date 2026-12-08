// Ad click carry — the pure core. Spec: pm/ad_click_carry.mdx (sign_up_cpa_io test 2026-12-08; ported to the .social docs by sign_up_cpa_social 2026-12-08).
//
// Keeps ?wtc_clid / ?wtc_ref from a tracked landing first-party on this docs host and adds them to
// every link to the We The Citizens app, which captures them at boot (we_citizens frontend
// src/lib/adClick.ts). Dependency-free on purpose: the Docusaurus client module
// (../adClickCarry.js) imports it, node --test imports it (tests/unit/adClickCarry.test.mjs), and a
// raw static HTML page could import it as a module script. Every browser object is passed in, so
// nothing here touches a global, and every function swallows its own failures (never throws).

export const CLID_RE = /^[A-Za-z0-9_-]{16,64}$/;
export const REF_RE = /^[A-Za-z0-9_-]{2,64}$/;
export const COOKIE_CLID = 'wtc_clid';
export const COOKIE_REF = 'wtc_ref';
export const STORE_KEY = 'wtc_ad_click';
export const MAX_AGE_S = 30 * 24 * 60 * 60;
const PARAMS = ['wtc_clid', 'wtc_ref'];

/** The production app host (the WeTheCitizens.social app), rewritten to the test base when one is configured. */
export const PROD_APP_HOST = 'wecitizens.social';
/** Hosts the .social app answers on. The docs themselves (m.wecitizens.social) are NOT an app host. */
const APP_HOSTS = new Set([PROD_APP_HOST, 'wethecitizens.social']);

const bare = (host) => String(host || '').toLowerCase().replace(/^www\./, '');

/** The test-track base URL (WTC_APP_BASE_URL) as {origin, host, path}, or null when unset/invalid. */
export function normalizeBase(base) {
  try {
    if (!base || typeof base !== 'string') return null;
    const u = new URL(base.trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return {origin: u.origin, host: u.host.toLowerCase(), path: u.pathname.replace(/\/+$/, '')};
  } catch {
    return null;
  }
}

/** Is this URL host (host[:port]) the app? */
export function isAppHost(host, base) {
  const h = bare(host);
  if (!h) return false;
  if (base && h === bare(base.host)) return true;
  return APP_HOSTS.has(h);
}

/**
 * The landing URL's ids. null when the search string has neither parameter (nothing to do).
 * Otherwise {clid, ref, cleaned}: valid values or '' and the search string without them.
 */
export function parseLanding(search) {
  try {
    const p = new URLSearchParams(search || '');
    if (!PARAMS.some((k) => p.has(k))) return null;
    const clid = p.get('wtc_clid') || '';
    const ref = p.get('wtc_ref') || '';
    PARAMS.forEach((k) => p.delete(k));
    const s = p.toString();
    return {
      clid: CLID_RE.test(clid) ? clid : '',
      ref: REF_RE.test(ref) ? ref : '',
      cleaned: s ? `?${s}` : '',
    };
  } catch {
    return null;
  }
}

export const gpcOn = (nav) => {
  try {
    return !!nav && nav.globalPrivacyControl === true;
  } catch {
    return false;
  }
};

/** Where a record is written: 'session' under Global Privacy Control, else 'persistent'. */
export function pickStore(nav) {
  return gpcOn(nav) ? 'session' : 'persistent';
}

function getStore(env, name) {
  try {
    return env[name] || null;
  } catch {
    return null;
  }
}

function readCookie(doc, name) {
  try {
    const m = String(doc.cookie || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
    return m ? decodeURIComponent(m[1]) : '';
  } catch {
    return '';
  }
}

function setCookie(doc, name, value, secure, maxAge) {
  try {
    doc.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secure ? '; Secure' : ''}`;
  } catch {
    /* cookies blocked */
  }
}

function clean(rec) {
  if (!rec) return null;
  const clid = CLID_RE.test(rec.clid || '') ? rec.clid : '';
  const ref = REF_RE.test(rec.ref || '') ? rec.ref : '';
  return clid || ref ? {clid, ref} : null;
}

function readJson(store, now) {
  try {
    if (!store) return null;
    const raw = store.getItem(STORE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || typeof v.at !== 'number' || now - v.at > MAX_AGE_S * 1000) {
      store.removeItem(STORE_KEY);
      return null;
    }
    return clean(v);
  } catch {
    return null;
  }
}

function dropPersistent(env) {
  try {
    const doc = env.document;
    if (doc && (readCookie(doc, COOKIE_CLID) || readCookie(doc, COOKIE_REF))) {
      setCookie(doc, COOKIE_CLID, '', false, 0);
      setCookie(doc, COOKIE_REF, '', false, 0);
    }
  } catch {
    /* ignore */
  }
  try {
    const ls = getStore(env, 'localStorage');
    if (ls && ls.getItem(STORE_KEY) !== null) ls.removeItem(STORE_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * The kept record {clid, ref}, or null. Under GPC only the session copy counts and persistent
 * copies are deleted. Otherwise the cookie wins, the localStorage mirror backs it up.
 * env: {document, localStorage, sessionStorage, navigator, now}
 */
export function readRecord(env) {
  try {
    const now = env.now ?? Date.now();
    if (pickStore(env.navigator) === 'session') {
      dropPersistent(env);
      return readJson(getStore(env, 'sessionStorage'), now);
    }
    const fromCookie = env.document
      ? clean({clid: readCookie(env.document, COOKIE_CLID), ref: readCookie(env.document, COOKIE_REF)})
      : null;
    return fromCookie || readJson(getStore(env, 'localStorage'), now);
  } catch {
    return null;
  }
}

/** Write a record (last click wins: it replaces whatever was kept). */
export function writeRecord(env, rec, secure) {
  try {
    const r = clean(rec);
    if (!r) return;
    const now = env.now ?? Date.now();
    const json = JSON.stringify({clid: r.clid, ref: r.ref, at: now});
    if (pickStore(env.navigator) === 'session') {
      dropPersistent(env);
      try {
        getStore(env, 'sessionStorage')?.setItem(STORE_KEY, json);
      } catch {
        /* blocked */
      }
      return;
    }
    if (env.document) {
      setCookie(env.document, COOKIE_CLID, r.clid, secure, r.clid ? MAX_AGE_S : 0);
      setCookie(env.document, COOKIE_REF, r.ref, secure, r.ref ? MAX_AGE_S : 0);
    }
    try {
      getStore(env, 'localStorage')?.setItem(STORE_KEY, json);
    } catch {
      /* blocked */
    }
  } catch {
    /* never throw */
  }
}

/**
 * The href to use for a link. Returns the INPUT STRING ITSELF when the link is not an app link, or
 * there is nothing to add and no base rewrite applies (the inert guarantee).
 * rec: {clid, ref} | null · base: normalizeBase() result | null · pageUrl: resolves relative hrefs.
 */
export function decorateHref(href, rec, base, pageUrl) {
  try {
    if (!href || typeof href !== 'string') return href;
    const r = clean(rec);
    if (!r && !base) return href;
    if (!/^https?:\/\//i.test(href.trim()) && !href.trim().startsWith('//')) return href;
    const u = new URL(href.trim(), pageUrl || 'https://m.wecitizens.social/');
    if (!isAppHost(u.host, base)) return href;
    let out = u;
    if (base && bare(u.host) === PROD_APP_HOST) {
      out = new URL(base.origin + base.path + u.pathname + u.search + u.hash);
    }
    if (r) {
      if (r.clid) out.searchParams.set('wtc_clid', r.clid);
      else out.searchParams.delete('wtc_clid');
      if (r.ref) out.searchParams.set('wtc_ref', r.ref);
      else out.searchParams.delete('wtc_ref');
    }
    const s = out.toString();
    return out === u && !r ? href : s;
  } catch {
    return href;
  }
}

/**
 * On page load / route change: take ids from the address, keep them, clean the address bar.
 * Returns the record now in force (or null). env adds {location, history}.
 */
export function carryOnLoad(env) {
  try {
    const loc = env.location;
    const found = loc ? parseLanding(loc.search) : null;
    if (found) {
      try {
        env.history?.replaceState(env.history.state, '', `${loc.pathname}${found.cleaned}${loc.hash}`);
      } catch {
        /* history blocked */
      }
      if (found.clid || found.ref) {
        writeRecord(env, {clid: found.clid, ref: found.ref}, loc.protocol === 'https:');
      }
    }
    return readRecord(env);
  } catch {
    return null;
  }
}
