// ============================================================================
// CodeReview Arena - Secure Admin Analytics Dashboard (#/admin)
// Protected by GitHub OAuth JWT (Layer 1) + PBKDF2 Password -> HMAC Session (Layer 2)
// ============================================================================

import React, { useState, useEffect, useCallback } from "react";
import { AuthUser } from "../types";
import { adminLogin, fetchAdminAnalytics } from "../services/api";
import { getAuthToken } from "../services/auth";
import {
  IconArrowRight,
  IconLock,
  IconShield,
  IconBarChart,
  IconGithub,
  IconAlertTriangle,
} from "../components/Icons";

interface AdminPageProps {
  authUser: AuthUser | null;
  onLoginWithGithub: () => void;
  onBackHome: () => void;
  onOpenReport: (submissionId: string) => void;
}

const ADMIN_SESSION_STORAGE = "codereview_admin_session_token";

export const AdminPage: React.FC<AdminPageProps> = ({
  authUser,
  onLoginWithGithub,
  onBackHome,
  onOpenReport,
}) => {
  const [adminToken, setAdminToken] = useState<string | null>(() =>
    sessionStorage.getItem(ADMIN_SESSION_STORAGE)
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (tokenToUse: string) => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const jwt = await getAuthToken();
      if (!jwt) {
        throw new Error("GitHub session missing. Please sign in again.");
      }
      const res = await fetchAdminAnalytics(jwt, tokenToUse);
      setAnalytics(res);
    } catch (err: any) {
      if (err.message?.includes("expired") || err.message?.includes("401")) {
        sessionStorage.removeItem(ADMIN_SESSION_STORAGE);
        setAdminToken(null);
      }
      setDataError(err.message || "Failed to load analytics");
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authUser && adminToken) {
      loadAnalytics(adminToken);
    }
  }, [authUser, adminToken, loadAnalytics]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const jwt = await getAuthToken();
      if (!jwt) {
        throw new Error("נדרשת התחברות GitHub פעילה לפני פתיחת לוח האדמין.");
      }
      const res = await adminLogin(username.trim(), password, jwt);
      sessionStorage.setItem(ADMIN_SESSION_STORAGE, res.admin_token);
      setAdminToken(res.admin_token);
      setPassword("");
    } catch (err: any) {
      setLoginError(err.message || "שגיאה באימות האדמין");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE);
    setAdminToken(null);
    setAnalytics(null);
  };

  // Layer 1 Gate: Must be authenticated with GitHub
  if (!authUser) {
    return (
      <main className="login-shell">
        <section className="login-panel">
          <div className="login-brand">
            <div className="login-brand-mark">
              <IconShield size={16} />
            </div>
            <span>Admin Access Gate</span>
          </div>
          <p className="login-desc">נדרשת התחברות עם חשבון ה-GitHub המורשה לפני הזנת פרטי האדמין.</p>
          <button type="button" className="btn btn-primary" onClick={onLoginWithGithub}>
            <IconGithub size={15} />
            <span>התחבר עם GitHub</span>
          </button>
          <button type="button" className="btn btn-ghost" onClick={onBackHome}>
            <IconArrowRight size={14} />
            <span>חזרה לאתר</span>
          </button>
        </section>
      </main>
    );
  }

  // Layer 2 Gate: Encrypted PBKDF2 Admin Credentials Unlock
  if (!adminToken) {
    return (
      <main className="login-shell">
        <section className="login-panel">
          <div className="login-brand">
            <div className="login-brand-mark">
              <IconLock size={16} />
            </div>
            <span>פתיחת לוח אדמין (שכבה 2)</span>
          </div>
          <p className="login-desc">
            מחובר כ-<span className="ltr-mono">@{authUser.username}</span>. הזן שם משתמש וסיסמת אדמין
            לפתיחת סשן מאובטח לשעתיים.
          </p>

          {loginError && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "9px 12px",
                borderRadius: "var(--radius-sm)",
                background: "#1c1012",
                border: "1px solid rgba(239,68,68,0.4)",
                color: "#fecaca",
                fontSize: "12.5px",
              }}
            >
              <IconAlertTriangle size={14} />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleUnlock} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              type="text"
              required
              autoComplete="username"
              placeholder="Admin Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                padding: "9px 11px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-medium)",
                background: "var(--bg-root)",
                direction: "ltr",
              }}
            />
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "9px 11px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-medium)",
                background: "var(--bg-root)",
                direction: "ltr",
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={isLoggingIn} style={{ marginTop: "4px" }}>
              <IconLock size={14} />
              <span>{isLoggingIn ? "מאמת..." : "פתח לוח אנליטיקס"}</span>
            </button>
          </form>

          <button type="button" className="btn btn-ghost" onClick={onBackHome}>
            <IconArrowRight size={14} />
            <span>חזרה לאתר</span>
          </button>
        </section>
      </main>
    );
  }

  // Unlocked Admin Analytics Dashboard
  const traffic = analytics?.traffic;
  const db = analytics?.database;

  return (
    <div className="page-shell">
      <div className="page-container" style={{ maxWidth: "1140px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button type="button" className="btn btn-ghost" onClick={onBackHome}>
              <IconArrowRight size={14} />
              <span>חזרה</span>
            </button>
            <span className="hub-divider">/</span>
            <IconBarChart size={16} />
            <h1 style={{ fontSize: "17px", fontWeight: 700 }}>Admin Analytics &amp; System Health</h1>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="btn"
              onClick={() => loadAnalytics(adminToken)}
              disabled={isLoadingData}
            >
              {isLoadingData ? "מרענן..." : "רענן נתונים"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={handleLock}>
              <IconLock size={13} />
              <span>נעל סשן</span>
            </button>
          </div>
        </header>

        {dataError && (
          <div className="panel" style={{ borderColor: "rgba(239,68,68,0.4)", color: "#fecaca" }}>
            {dataError}
          </div>
        )}

        {isLoadingData && !analytics ? (
          <div className="panel" style={{ textAlign: "center", padding: "40px", color: "var(--text-dim)" }}>
            טוען נתוני DB ו-Backend...
          </div>
        ) : analytics && (
          <>
            {/* KPI Summary Grid */}
            <section className="kpi-grid">
              <div className="kpi-box">
                <span className="kpi-label">מבקרים ייחודיים (24ש' / 7י' / 30י')</span>
                <span className="kpi-value ltr-mono">
                  {traffic.unique_sessions_24h} / {traffic.unique_sessions_7d} / {traffic.unique_sessions_30d}
                </span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">צפיות בדפים (30 יום)</span>
                <span className="kpi-value">{traffic.page_views_30d}</span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">משתמשים רשומים (DB)</span>
                <span className="kpi-value">{db.total_users}</span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">הגשות Review / ציון ממוצע</span>
                <span className="kpi-value ltr-mono">
                  {db.total_submissions} ({db.avg_score})
                </span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">ראיונות נעולים / Follow-up</span>
                <span className="kpi-value ltr-mono">
                  {db.interview_mode_submissions} / {db.followup_completed}
                </span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">שגיאות API (30 יום)</span>
                <span className="kpi-value" style={{ color: traffic.api_errors_30d > 0 ? "var(--status-red)" : "var(--status-green)" }}>
                  {traffic.api_errors_30d}
                </span>
              </div>
            </section>

            {/* Level Breakdown & Top Viewed Challenges */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "14px" }}>
              <section className="panel">
                <h2 className="ws-brief-label" style={{ marginBottom: "12px" }}>ביצועים לפי רמה (DB)</h2>
                <table className="pr-table">
                  <thead>
                    <tr>
                      <th scope="col">רמה</th>
                      <th scope="col">הגשות</th>
                      <th scope="col">ציון ממוצע</th>
                    </tr>
                  </thead>
                  <tbody>
                    {db.level_breakdown.map((row: any) => (
                      <tr key={row.level} style={{ cursor: "default" }}>
                        <td>
                          <span className="pr-level-tag">
                            <span className={`status-dot level-${row.level}`} />
                            <span>Level {row.level}</span>
                          </span>
                        </td>
                        <td className="num-tabular">{row.submissions}</td>
                        <td className="num-tabular">{row.avg_score} / 100</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="panel">
                <h2 className="ws-brief-label" style={{ marginBottom: "12px" }}>אתגרים הכי נצפים (30 יום)</h2>
                {traffic.top_challenges.length === 0 ? (
                  <p style={{ color: "var(--text-dim)", fontSize: "13px" }}>טרם נאספו צפיות אתגרים.</p>
                ) : (
                  <table className="pr-table">
                    <thead>
                      <tr>
                        <th scope="col">Slug</th>
                        <th scope="col">פתיחות</th>
                      </tr>
                    </thead>
                    <tbody>
                      {traffic.top_challenges.map((ch: any) => (
                        <tr key={ch.slug} style={{ cursor: "default" }}>
                          <td className="ltr-mono" style={{ fontSize: "12px" }}>{ch.slug}</td>
                          <td className="num-tabular">{ch.views}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>

            {/* Recent Submissions Table */}
            <section className="panel">
              <h2 className="ws-brief-label" style={{ marginBottom: "12px" }}>הגשות אחרונות (DB)</h2>
              <div className="pr-table-wrap">
                <table className="pr-table">
                  <thead>
                    <tr>
                      <th scope="col">אתגר</th>
                      <th scope="col">רמה</th>
                      <th scope="col">מצב</th>
                      <th scope="col">ציון</th>
                      <th scope="col">תאריך</th>
                      <th scope="col">דו"ח</th>
                    </tr>
                  </thead>
                  <tbody>
                    {db.recent_submissions.map((s: any) => (
                      <tr key={s.id} style={{ cursor: "default" }}>
                        <td style={{ fontSize: "13px" }}>{s.challenge_title}</td>
                        <td className="ltr-mono" style={{ fontSize: "12px" }}>L{s.level}</td>
                        <td className="ltr-mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>{s.mode}</td>
                        <td className="num-tabular">{s.score ?? "—"}</td>
                        <td className="num-tabular" style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                          {new Date(s.created_at).toLocaleString()}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn"
                            style={{ padding: "3px 8px", fontSize: "11.5px" }}
                            onClick={() => onOpenReport(s.id)}
                          >
                            Scorecard
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
