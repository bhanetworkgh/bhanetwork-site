/**
 * Where a lead came from.
 *
 * Three things, kept apart on purpose:
 *
 *   - `source_campaign` is the lane's campaign key. It is always the config's
 *     `source_campaign` (Mechanics v0.2.2 §3: `vfarm_flagship_1031`) and it is
 *     read nowhere else. No query parameter can override it — the form does
 *     not even look for one. That lives in EarlyAccessForm, which reads it
 *     straight off the config.
 *
 *   - `utm` is every `utm_*` query parameter the visitor arrived with, as-is:
 *     the key and the value exactly as they were in the URL. Nothing is
 *     inferred from the referrer or anything else, and a URL with no utm_*
 *     parameters sends an empty object — a guessed attribution is worse than
 *     a blank one, because it looks like evidence.
 *
 *   - `arrival` (30 Nov 2026, Destiny) is what the browser itself reported
 *     when the visitor first landed: the referring site's host name only (no
 *     path, no query), and the first page of the site they opened. It is a
 *     fact about the visit, never a campaign: it never fills `utm`, and the
 *     dashboard keeps it apart. Read once, when the app starts, held in
 *     memory only (no cookie, no storage), so moving between pages cannot
 *     rewrite it. `referrer_kind` says which case it was: `external` (another
 *     site sent them), `none` (the browser sent no referrer: typed in, a
 *     bookmark, or an app that hides it) or `same_site` (a full reload from
 *     another page of this site, so the outside source is not known).
 */
export function readUtm(search: string): Record<string, string> {
  const utm: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(search)) {
    /* First occurrence wins, so a repeated key cannot overwrite the original. */
    if (key.startsWith('utm_') && !(key in utm)) utm[key] = value;
  }
  return utm;
}

export type Arrival = { referrer: string; referrer_kind: 'external' | 'none' | 'same_site'; landing_page: string };

const OWN_HOSTS = ['bhanetwork.org', 'www.bhanetwork.org', 'bhanetwork-site.onrender.com'];

/** Pure: the referrer's host, lower case, or the case that stands in for it. */
export function readArrival(referrer: string, landingPath: string): Arrival {
  const landing_page = landingPath.slice(0, 200);
  let host = '';
  try {
    host = referrer ? new URL(referrer).hostname.toLowerCase() : '';
  } catch {
    host = '';
  }
  if (!host) return { referrer: '', referrer_kind: 'none', landing_page };
  if (OWN_HOSTS.includes(host)) return { referrer: '', referrer_kind: 'same_site', landing_page };
  return { referrer: host.slice(0, 200), referrer_kind: 'external', landing_page };
}

let first: Arrival | null = null;

/** Called once in main.tsx before the app renders. A second call keeps the first answer. */
export function captureArrival(): void {
  if (first || typeof window === 'undefined') return;
  first = readArrival(document.referrer, window.location.pathname);
}

/** The arrival read at start, as plain strings for the payload. Empty before it was read. */
export function arrival(): Record<string, string> {
  return first ? { ...first } : {};
}
