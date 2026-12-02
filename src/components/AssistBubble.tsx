import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from './Icon';
import { MAX_QUESTION, SUGGESTED_QUESTIONS, askAssist, type AssistLink } from '../lib/siteAssist';

/**
 * vFarm Assist's chat bubble (LOOP-1795839650486-SITF). A button in the
 * bottom-right corner of every page opens a small panel; a question goes to
 * CST and the fixed answer it returns is shown with its links. It answers four
 * things only (what vFarm is, Early Access, signing up, support) and points
 * everything else to support@bhanetwork.org.
 */

interface Turn {
  id: number;
  from: 'visitor' | 'assist';
  text: string;
  links?: AssistLink[];
}

const GREETING =
  "vFarm Assist from Bays Horizon Network. I'm Genie, an automated assistant. I can answer basic questions about vFarm, Early Access, signing up and support.";

export function AssistBubble() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    setTurns((t) => [...t, { id: nextId.current++, from: 'visitor', text }]);
    setDraft('');
    setBusy(true);
    const reply = await askAssist(text);
    setTurns((t) => [...t, { id: nextId.current++, from: 'assist', text: reply.answer, links: reply.links }]);
    setBusy(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(draft);
  }

  return (
    <div className="assist">
      {open && (
        <section className="assist-panel" role="dialog" aria-label="vFarm Assist" id="assist-panel">
          <header className="assist-head">
            <span className="assist-title">vFarm Assist</span>
            <button
              type="button"
              className="assist-close"
              aria-label="Close vFarm Assist"
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
              }}
            >
              <Icon name="close" size={18} />
            </button>
          </header>

          <div className="assist-log" ref={logRef} aria-live="polite">
            <p className="assist-msg assist-msg-in">{GREETING}</p>
            {turns.map((turn) => (
              <div key={turn.id} className={`assist-msg ${turn.from === 'visitor' ? 'assist-msg-out' : 'assist-msg-in'}`}>
                <p>{turn.text}</p>
                {turn.links && turn.links.length > 0 && (
                  <ul className="assist-links">
                    {turn.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href}>{link.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {busy && <p className="assist-msg assist-msg-in assist-typing">Looking that up…</p>}
          </div>

          {turns.length === 0 && (
            <div className="assist-suggest">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button key={q} type="button" className="assist-chip" onClick={() => void ask(q)} disabled={busy}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <form className="assist-form" onSubmit={onSubmit}>
            <label htmlFor="assist-question" className="sr-only">
              Your question
            </label>
            <input
              ref={inputRef}
              id="assist-question"
              className="assist-input"
              value={draft}
              maxLength={MAX_QUESTION}
              placeholder="Ask a question"
              autoComplete="off"
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="assist-send" aria-label="Send" disabled={busy || !draft.trim()}>
              <Icon name="arrowUp" size={18} />
            </button>
          </form>
          <p className="assist-note">An automated assistant. It sees no farm data and gives no prices or dates.</p>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        className="assist-toggle"
        aria-expanded={open}
        aria-controls="assist-panel"
        aria-label={open ? 'Close vFarm Assist' : 'Open vFarm Assist'}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={open ? 'close' : 'chat'} size={24} />
      </button>
    </div>
  );
}
