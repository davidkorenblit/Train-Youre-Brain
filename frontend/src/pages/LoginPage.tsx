// ============================================================================
// CodeReview Arena - Minimal Linear Gatekeeper LoginPage (Zero Emojis)
// ============================================================================

import React from "react";
import { IconGitPullRequest, IconGithub, IconShield, IconCheck } from "../components/Icons";

interface LoginPageProps {
  onLoginWithGithub: () => void;
  onContinueAsGuest: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginWithGithub,
  onContinueAsGuest,
}) => {
  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-heading">
        <div className="login-brand">
          <div className="login-brand-mark">
            <IconGitPullRequest size={16} />
          </div>
          <span className="ltr-mono">CodeReview Arena</span>
        </div>

        <div>
          <h1 id="login-heading" className="login-heading">
            אימון ביקורת קוד ברמת פרודקשן
          </h1>
          <p className="login-desc">
            סקור 50 משימות PR אמיתיות מקוד פתוח ופרצות אבטחה (BugsInPy &amp; GHSA), וקבל הערכת
            ראיון מפורטת ב-4 מדדי Rubric + שאלות המשך.
          </p>
        </div>

        <div className="login-actions">
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: "100%", padding: "10px 14px" }}
            onClick={onLoginWithGithub}
          >
            <IconGithub size={16} />
            <span>התחבר עם GitHub</span>
          </button>

          <button
            type="button"
            className="btn"
            style={{ width: "100%", padding: "9px 14px" }}
            onClick={onContinueAsGuest}
          >
            המשך כאורח לתרגול מהיר
          </button>
        </div>

        <ul className="login-meta-list">
          <li>
            <IconCheck size={14} />
            <span>50 באגים אמיתיים מ-FastAPI, Sanic, Tornado, Django CMS ועוד</span>
          </li>
          <li>
            <IconShield size={14} />
            <span>מצב ראיון נעול (Lockdown) + Candidate Scorecard ניתן לשיתוף</span>
          </li>
        </ul>
      </section>
    </main>
  );
};
