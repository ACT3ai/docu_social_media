// When the homepage says that our Terms of Service or Privacy Policy changed, and in which words.
// The same file is in act3_Marketing_NextGen, docus_we_citizens and docu_social_media: change it in all three.

const WINDOW_MONTHS = 4;
const ZONE = 'America/Los_Angeles';

/** The calendar day, YYYY-MM-DD, in Pacific time: everybody sees the same date. */
const dayOf = (d) => new Intl.DateTimeFormat('sv-SE', {timeZone: ZONE}).format(d);

/** The same day of the month, n months on; the last day of a shorter month. */
function addMonths(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0));
  last.setUTCDate(Math.min(d, last.getUTCDate()));
  return last.toISOString().slice(0, 10);
}

const words = (day) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'});

/** What the homepage box says and where it goes; null when there is nothing to show. */
export function homeNotice({terms, privacy} = {}, now = new Date()) {
  const today = dayOf(now);
  const recent = (doc) => {
    const at = new Date(doc?.changed ?? NaN);
    if (Number.isNaN(at.getTime())) return null;
    const day = dayOf(at);
    return today < addMonths(day, WINDOW_MONTHS) ? {...doc, day} : null;
  };
  const t = recent(terms);
  const p = recent(privacy);
  const first = t ?? p;
  if (!first) return null;
  const rows = t && p
    ? ['IMPORTANT: Terms of Service &', 'Privacy Policy Updated']
    : [`IMPORTANT: ${t ? 'Terms of Service' : 'Privacy Policy'} updated`];
  const day = t && p && p.day > t.day ? p.day : first.day;
  return {rows, href: first.url, lastChanged: words(day)};
}
