import { useEffect } from 'react';
import { VFARM_SIGN_IN, login } from '../content/site';

/**
 * vFarm accounts are open (9 Dec 2026): sign-in lives in the vFarm app.
 * This page only sends people there, so old /login links keep working.
 */
export function Login() {
  useEffect(() => {
    window.location.replace(VFARM_SIGN_IN);
  }, []);

  return (
    <section className="hero-wrap">
      <div className="hero hero-login">
        <div className="hero-glow" aria-hidden="true" />
        <div className="login-grid">
          <div>
            <p className="pill-label on-dark">{login.eyebrow}</p>
            <h1 className="display display-accent login-title">{login.heading}</h1>
            <p className="lead on-dark">
              {login.status}. If nothing happens, <a href={VFARM_SIGN_IN}>open vFarm sign-in</a>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
