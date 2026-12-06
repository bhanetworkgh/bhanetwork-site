import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  emptyJoin,
  JOIN_CONSENT_TEXT,
  JOIN_LABELS,
  joinProblems,
  sendJoin,
  type JoinAnswers,
  type JoinField,
} from '../lib/siteJoin';
import { Button } from '../components/Button';

const SUPPORT_EMAIL = 'support@bhanetwork.org';

/**
 * /vfarm/assist: join vFarm Assist (LOOP-1791459122998-Y5RK, Option A).
 *
 * Four fields, Jason's words exactly (LOOP-1796146945489-5WD1). Success is
 * shown only after CST answers 201 with a join id; anything else keeps every
 * answer on screen with a plain message so the person can try again.
 */
export function JoinAssist() {
  const ids = useId();
  const [answers, setAnswers] = useState<JoinAnswers>(emptyJoin);
  const [errors, setErrors] = useState<Partial<Record<JoinField, string>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const set = <K extends JoinField>(key: K, value: JoinAnswers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const problems = joinProblems(answers);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;
    setState('sending');
    const result = await sendJoin(answers, '/vfarm/assist');
    if (result.ok) {
      setState('done');
      return;
    }
    setState('error');
    setMessage(
      result.reason === 'busy'
        ? 'Too many requests right now. Please try again in a minute.'
        : result.reason === 'invalid'
          ? 'Please check your answers and try again.'
          : `This did not go through. Please try again, or email ${SUPPORT_EMAIL}.`,
    );
  }

  const field = (key: 'full_name' | 'email' | 'mobile', type: string, autoComplete: string, inputMode?: 'email' | 'tel') => {
    const id = `${ids}-${key}`;
    const errorId = `${id}-error`;
    return (
      <div className="form-field">
        <label className="form-label t-body" htmlFor={id}>
          {JOIN_LABELS[key]}
          <span className="form-required" aria-hidden="true">
            {' '}
            *
          </span>
        </label>
        <input
          id={id}
          name={key}
          className="input"
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          required
          value={answers[key]}
          disabled={state === 'sending'}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={errors[key] ? errorId : undefined}
          onChange={(e) => set(key, e.target.value)}
        />
        {errors[key] && (
          <span className="form-error t-body" id={errorId}>
            {errors[key]}
          </span>
        )}
      </div>
    );
  };

  return (
    <section className="container section narrow prose">
      <p className="pill-label">vFarm Assist</p>
      <h1 className="display-sm">Join vFarm Assist</h1>
      <p>
        vFarm Assist is our automated assistant for vFarm owners. Leave your details to get updates and support about
        your vFarm by text, WhatsApp and email. A person is always one step away: see{' '}
        <Link className="link" to="/support">
          Support
        </Link>
        .
      </p>

      {state === 'done' ? (
        <div role="status">
          <h2>You have joined vFarm Assist.</h2>
          <p>
            We will contact you about your vFarm by text, WhatsApp and email. Reply STOP to any text to opt out at any
            time. For anything else, email{' '}
            <a className="link" href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} aria-busy={state === 'sending'}>
          {field('full_name', 'text', 'name')}
          {field('email', 'email', 'email', 'email')}
          {field('mobile', 'tel', 'tel', 'tel')}
          <div className="form-field">
            <label className="form-choice t-body" htmlFor={`${ids}-consent`}>
              <input
                id={`${ids}-consent`}
                name="consent"
                type="checkbox"
                required
                checked={answers.consent}
                disabled={state === 'sending'}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={`${ids}-consent-text${errors.consent ? ` ${ids}-consent-error` : ''}`}
                onChange={(e) => set('consent', e.target.checked)}
              />{' '}
              {JOIN_LABELS.consent}
            </label>
            <p className="t-body dim form-help" id={`${ids}-consent-text`}>
              {JOIN_CONSENT_TEXT}
            </p>
            {errors.consent && (
              <span className="form-error t-body" id={`${ids}-consent-error`}>
                {errors.consent}
              </span>
            )}
          </div>
          {state === 'error' && (
            <p className="form-error t-body" role="alert">
              {message}
            </p>
          )}
          <Button variant="primary" type="submit" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Join vFarm Assist'}
          </Button>
          <p className="t-body dim">
            Agreeing is not a condition of buying anything from us. See our{' '}
            <Link className="link" to="/terms">
              Terms
            </Link>{' '}
            and{' '}
            <Link className="link" to="/privacy">
              Privacy
            </Link>
            .
          </p>
        </form>
      )}
    </section>
  );
}
