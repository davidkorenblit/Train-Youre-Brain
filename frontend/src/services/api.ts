// ============================================================================
// CodeReview Arena - Frontend API Client (v2.0)
// ============================================================================

import {
  ChallengeMetadata,
  ChallengeDetail,
  UserComment,
  SubmitReviewResponse,
  SubmitFollowUpResponse,
  ReportLanguage,
  ReviewMode,
  IntegrityTelemetry,
  InterviewTrack,
} from "../types";

const BACKEND_URL =
  import.meta.env.VITE_API_URL || "https://train-youre-brain.dycoren18.workers.dev";

export async function fetchChallenges(): Promise<ChallengeMetadata[]> {
  const res = await fetch(`${BACKEND_URL}/api/challenges`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${res.status}: Failed to load challenges`);
  }
  const data = await res.json();
  return data.challenges || [];
}

export async function fetchChallenge(identifier: string): Promise<ChallengeDetail> {
  const res = await fetch(`${BACKEND_URL}/api/challenges/${identifier}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${res.status}: Failed to load challenge`);
  }
  const data = await res.json();
  return data.challenge;
}

export async function submitReview(
  identifier: string,
  comments: UserComment[],
  options?: {
    userId?: string;
    authToken?: string | null;
    mode?: ReviewMode;
    reportLanguage?: ReportLanguage;
    integrityTelemetry?: IntegrityTelemetry;
  }
): Promise<SubmitReviewResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (options?.authToken) {
    headers["Authorization"] = `Bearer ${options.authToken}`;
  }

  const res = await fetch(`${BACKEND_URL}/api/challenges/${identifier}/submit`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      comments,
      user_id: options?.userId,
      mode: options?.mode || "practice",
      report_language: options?.reportLanguage || "he",
      integrity_telemetry: options?.integrityTelemetry || {},
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}: Review submission failed`);
  }
  return data;
}

export async function submitFollowUp(
  submissionId: string,
  answers: { question: string; answer: string }[],
  reportLanguage: ReportLanguage = "he",
  authToken?: string | null
): Promise<SubmitFollowUpResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${BACKEND_URL}/api/submissions/${submissionId}/followup`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      answers,
      report_language: reportLanguage,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}: Follow-up evaluation failed`);
  }
  return data;
}

export async function fetchSubmission(submissionId: string) {
  const res = await fetch(`${BACKEND_URL}/api/submissions/${submissionId}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${res.status}: Failed to load submission`);
  }
  const data = await res.json();
  return data.submission;
}

export async function toggleSubmissionPublic(submissionId: string, isPublic: boolean) {
  const res = await fetch(`${BACKEND_URL}/api/submissions/${submissionId}/visibility`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_public_report: isPublic }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}: Failed to update visibility`);
  }
  return data;
}

export async function fetchTracks(): Promise<InterviewTrack[]> {
  const res = await fetch(`${BACKEND_URL}/api/tracks`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${res.status}: Failed to load tracks`);
  }
  const data = await res.json();
  return data.tracks || [];
}

function getAnonymousSessionId(): string {
  const key = "codereview_anon_session";
  let sid = sessionStorage.getItem(key);
  if (!sid) {
    sid = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(key, sid);
  }
  return sid;
}

export function trackAnalyticsEvent(
  eventType: "page_view" | "challenge_open" | "review_submit" | "followup_submit" | "api_error",
  details?: { path?: string; challenge_slug?: string; meta?: Record<string, any> },
  authToken?: string | null
): void {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
  fetch(`${BACKEND_URL}/api/analytics/event`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      event_type: eventType,
      session_id: getAnonymousSessionId(),
      path: details?.path || window.location.hash || "#/",
      challenge_slug: details?.challenge_slug,
      referrer: document.referrer || undefined,
      meta: details?.meta || {},
    }),
  }).catch(() => {});
}

export async function adminLogin(
  username: string,
  password: string,
  githubJwt: string
): Promise<{ admin_token: string; expires_in: number }> {
  const res = await fetch(`${BACKEND_URL}/api/admin/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${githubJwt}`,
    },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}: Admin login failed`);
  }
  return data;
}

export async function fetchAdminAnalytics(
  githubJwt: string,
  adminSessionToken: string
): Promise<any> {
  const res = await fetch(`${BACKEND_URL}/api/admin/analytics`, {
    headers: {
      Authorization: `Bearer ${githubJwt}`,
      "X-Admin-Session": adminSessionToken,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}: Failed to fetch admin analytics`);
  }
  return data;
}
