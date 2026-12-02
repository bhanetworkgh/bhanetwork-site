/**
 * vFarm Assist on bhanetwork.org (LOOP-1795839650486-SITF, Destiny, 2 Dec 2026).
 *
 * The chat bubble sends a visitor's question to CST's public endpoint
 * (POST /api/v1/site/ask, bha_cst PR #96) and shows the fixed answer it sends
 * back. CST chooses the answer from five fixed texts; nothing here writes one.
 * This file holds the parts that need no browser, so `npm test` can check
 * them: the request, the reading of the answer, and which links are allowed.
 */

export const SITE_ASK_URL = 'https://bha-cst-7u9e.onrender.com/api/v1/site/ask';
export const SUPPORT_EMAIL = 'support@bhanetwork.org';
export const MAX_QUESTION = 300;
const TIMEOUT_MS = 12_000;

export const SUGGESTED_QUESTIONS = [
  'What is vFarm?',
  'What is Early Access?',
  'How do I sign up?',
  'How do I reach support?',
] as const;

export interface AssistLink {
  label: string;
  href: string;
}

export interface AssistReply {
  ok: boolean;
  answer: string;
  links: AssistLink[];
  /** The id CST logged the turn under, when it answered. */
  turnId?: string;
}

/** Only a path on this site or the support mailto is shown. Anything else is dropped. */
export function safeLink(link: unknown): AssistLink | null {
  if (!link || typeof link !== 'object') return null;
  const { label, href } = link as { label?: unknown; href?: unknown };
  if (typeof label !== 'string' || typeof href !== 'string') return null;
  const text = label.trim();
  if (!text) return null;
  const isPath = href.startsWith('/') && !href.startsWith('//');
  const isSupport = href === `mailto:${SUPPORT_EMAIL}`;
  return isPath || isSupport ? { label: text, href } : null;
}

/** What the visitor sees when CST could not answer: never a blank panel. */
export function unavailable(reason: 'busy' | 'off' | 'down' | 'invalid'): AssistReply {
  const lead =
    reason === 'busy'
      ? 'Too many questions right now. Please try again in a minute.'
      : reason === 'invalid'
        ? `Please ask in ${MAX_QUESTION} characters or fewer.`
        : 'The assistant is not available right now.';
  return {
    ok: false,
    answer: `${lead} You can always email ${SUPPORT_EMAIL}.`,
    links: [{ label: 'Email support', href: `mailto:${SUPPORT_EMAIL}` }],
  };
}

/** Turns CST's reply into what the panel shows. */
export function readReply(status: number, body: unknown): AssistReply {
  const data = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  if (status === 200 && data.ok === true && typeof data.answer === 'string' && data.answer.trim()) {
    const links = Array.isArray(data.links) ? data.links.map(safeLink).filter((l): l is AssistLink => l !== null) : [];
    return {
      ok: true,
      answer: data.answer.trim(),
      links,
      turnId: typeof data.turn_id === 'string' ? data.turn_id : undefined,
    };
  }
  if (status === 429) return unavailable('busy');
  if (status === 503) return unavailable('off');
  if (status === 400) return unavailable('invalid');
  return unavailable('down');
}

/** Asks CST. Never throws: a failure comes back as the "not available" reply. */
export async function askAssist(question: string, fetchImpl: typeof fetch = fetch): Promise<AssistReply> {
  const text = question.trim().slice(0, MAX_QUESTION);
  if (!text) return unavailable('invalid');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(SITE_ASK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: text }),
      signal: controller.signal,
    });
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    return readReply(res.status, body);
  } catch {
    return unavailable('down');
  } finally {
    clearTimeout(timer);
  }
}
