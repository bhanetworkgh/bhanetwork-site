/**
 * Join vFarm Assist from the website (LOOP-1791459122998-Y5RK, Option A,
 * Jason 5 Dec 2026). The four-field form and its words are Jason's canonical
 * copy on LOOP-1796146945489-5WD1, word for word. Do not reword them here: CST
 * records the same words as wording version cst_web_consent_v1, and the two
 * must match.
 *
 * The form POSTs to CST (POST /api/v1/site/join, bha_cst PR #120), which records
 * the opt-in and who joined. This file holds the parts that need no browser, so
 * `npm test` can check them.
 */

export const SITE_JOIN_URL = 'https://bha-cst-7u9e.onrender.com/api/v1/site/join';
const TIMEOUT_MS = 12_000;

export const JOIN_LABELS = {
  full_name: 'Full name',
  email: 'Email address',
  mobile: 'Mobile number',
  consent: 'I agree to receive updates and support about my vFarm by SMS, WhatsApp, and email.',
} as const;

export const JOIN_CONSENT_TEXT =
  'By checking this box, you agree that Bays Horizon may contact you about your vFarm by SMS, WhatsApp, and email. Message and data rates may apply. You can reply STOP to opt out at any time.';

export interface JoinAnswers {
  full_name: string;
  email: string;
  mobile: string;
  consent: boolean;
}

export type JoinField = keyof JoinAnswers;

export function emptyJoin(): JoinAnswers {
  return { full_name: '', email: '', mobile: '', consent: false };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** True for +<country><number>, or a 10-digit US number, with common separators. */
export function looksLikeMobile(raw: string): boolean {
  const digits = raw.trim().replace(/[\s().-]/g, '');
  return /^\+[1-9]\d{7,14}$/.test(digits) || /^1?\d{10}$/.test(digits);
}

/** Every problem in the form, keyed by field. Empty when it can be sent. */
export function joinProblems(a: JoinAnswers): Partial<Record<JoinField, string>> {
  const found: Partial<Record<JoinField, string>> = {};
  if (!a.full_name.trim()) found.full_name = 'This is a required question.';
  else if (a.full_name.trim().length > 200) found.full_name = 'Keep this to 200 characters or fewer.';
  if (!a.email.trim()) found.email = 'This is a required question.';
  else if (!EMAIL.test(a.email.trim())) found.email = 'Enter a valid email address.';
  if (!a.mobile.trim()) found.mobile = 'This is a required question.';
  else if (!looksLikeMobile(a.mobile)) found.mobile = 'Enter a mobile number, with the country code if you are outside the US.';
  if (!a.consent) found.consent = 'Tick the box to join.';
  return found;
}

/** What the request body carries: the answers and the page, nothing else. */
export function joinBody(a: JoinAnswers, page: string): Record<string, string | boolean> {
  return {
    full_name: a.full_name.trim(),
    email: a.email.trim().toLowerCase(),
    mobile: a.mobile.trim(),
    consent: a.consent === true,
    page,
  };
}

export type JoinResult =
  | { ok: true; joinId: string }
  | { ok: false; reason: 'busy' | 'off' | 'invalid' | 'down'; fields?: string[] };

/** Success only on 201 with { ok: true, join_id }. Anything else is a failure the visitor sees. */
export function readJoinReply(status: number, body: unknown): JoinResult {
  const data = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  if (status === 201 && data.ok === true && typeof data.join_id === 'string' && data.join_id) {
    return { ok: true, joinId: data.join_id };
  }
  if (status === 429) return { ok: false, reason: 'busy' };
  if (status === 503) return { ok: false, reason: 'off' };
  if (status === 400) {
    const fields = Array.isArray(data.fields) ? data.fields.filter((f): f is string => typeof f === 'string') : [];
    return { ok: false, reason: 'invalid', fields };
  }
  return { ok: false, reason: 'down' };
}

/** Sends the form to CST. Never throws. */
export async function sendJoin(
  a: JoinAnswers,
  page: string,
  fetchImpl: typeof fetch = fetch,
): Promise<JoinResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(SITE_JOIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(joinBody(a, page)),
      signal: controller.signal,
    });
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    return readJoinReply(res.status, body);
  } catch {
    return { ok: false, reason: 'down' };
  } finally {
    clearTimeout(timer);
  }
}
