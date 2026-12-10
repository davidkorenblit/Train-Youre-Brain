// ============================================================================
// CodeReview Arena - Main Application Controller (v2.0 - Sprint 2)
// Features: Hash Routing (#/report/:id), Interview Tracks, Exam Lockdown Mode,
// PR Diff Workspace, 4-Metric Rubric & AI Follow-up Q&A
// ============================================================================

import { useState, useEffect, useCallback, useRef } from "react";
import { LoginPage } from "./pages/LoginPage";
import { HubPage } from "./pages/HubPage";
import { ReportPage } from "./pages/ReportPage";
import { AdminPage } from "./pages/AdminPage";
import { Workspace } from "./components/Workspace";
import { useExamLockdown } from "./hooks/useExamLockdown";
import { formatCountdown, parseReportHash } from "./utils/lockdownUtils";
import {
  ChallengeMetadata,
  ChallengeDetail,
  UserComment,
  SubmitReviewResponse,
  SolvedRecord,
  AuthUser,
  ReportLanguage,
  ReviewMode,
  InterviewTrack,
} from "./types";
import {
  fetchChallenges,
  fetchChallenge,
  fetchTracks,
  submitReview,
  submitFollowUp,
  trackAnalyticsEvent,
} from "./services/api";
import {
  signInWithGithub,
  signOut,
  getCurrentUser,
  getAuthToken,
  onAuthStateChange,
} from "./services/auth";

const STORAGE_SOLVED_KEY = "codereview_arena_solved_map";

export function App() {
  const [challenges, setChallenges] = useState<ChallengeMetadata[]>([]);
  const [tracks, setTracks] = useState<InterviewTrack[]>([]);
  const [currentChallenge, setCurrentChallenge] = useState<ChallengeDetail | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hash Routes (#/report/:id and #/admin)
  const [reportId, setReportId] = useState<string | null>(() =>
    parseReportHash(window.location.hash)
  );
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => window.location.hash === "#/admin"
  );

  // Review, Mode, Rubric & Follow-up State
  const [reviewMode, setReviewMode] = useState<ReviewMode>("practice");
  const [comments, setComments] = useState<UserComment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResponse, setEvaluationResponse] = useState<SubmitReviewResponse | null>(null);
  const [reportLanguage, setReportLanguage] = useState<ReportLanguage>("he");
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [isSubmittingFollowUp, setIsSubmittingFollowUp] = useState(false);

  // Auth State (GitHub OAuth)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isGuestMode, setIsGuestMode] = useState(false);

  const [solvedMap, setSolvedMap] = useState<Record<string, SolvedRecord>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SOLVED_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Restore saved OAuth redirect hash & listen to hashchange
  useEffect(() => {
    const savedHash = sessionStorage.getItem("codereview_oauth_redirect_hash");
    if (savedHash && !window.location.hash) {
      sessionStorage.removeItem("codereview_oauth_redirect_hash");
      window.location.hash = savedHash;
    }

    const onHashChange = () => {
      setReportId(parseReportHash(window.location.hash));
      setIsAdminRoute(window.location.hash === "#/admin");
    };
    window.addEventListener("hashchange", onHashChange);
    trackAnalyticsEvent("page_view", { path: window.location.hash || "#/" });
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    getCurrentUser()
      .then(setAuthUser)
      .catch(() => {})
      .finally(() => setIsAuthChecking(false));

    const unsubscribe = onAuthStateChange((user) => {
      setAuthUser(user);
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    async function init() {
      setIsLoadingChallenges(true);
      setError(null);
      try {
        const [list, trackList] = await Promise.all([
          fetchChallenges(),
          fetchTracks().catch(() => []),
        ]);
        setChallenges(list);
        setTracks(trackList);
      } catch (err: any) {
        setError(err.message || "Failed to load challenges from API");
      } finally {
        setIsLoadingChallenges(false);
      }
    }
    init();
  }, []);

  const telemetryRef = useRef<any>({});

  const handleSubmitReviewRef = useCallback(async () => {
    if (!currentChallenge || isSubmitting) return;
    if (comments.length === 0 && reviewMode !== "interview") return;

    setIsSubmitting(true);
    setError(null);

    try {
      const token = await getAuthToken().catch(() => null);
      const result = await submitReview(currentChallenge.slug, comments, {
        userId: authUser?.id,
        authToken: token,
        mode: reviewMode,
        reportLanguage,
        integrityTelemetry: telemetryRef.current,
      });
      setEvaluationResponse(result);

      if (
        result.submission_id &&
        result.evaluation.followup_questions &&
        result.evaluation.followup_questions.length > 0
      ) {
        setShowFollowUpModal(true);
      }

      const updatedSolved: Record<string, SolvedRecord> = {
        ...solvedMap,
        [currentChallenge.id]: {
          score: result.evaluation.score,
          snr: result.evaluation.snr_rating,
          timestamp: new Date().toISOString(),
          submissionId: result.submission_id,
        },
      };
      setSolvedMap(updatedSolved);
      localStorage.setItem(STORAGE_SOLVED_KEY, JSON.stringify(updatedSolved));
    } catch (err: any) {
      setError(err.message || "שגיאה בשיגור הביקורת ל-AI");
    } finally {
      setIsSubmitting(false);
    }
  }, [currentChallenge, comments, isSubmitting, authUser, reviewMode, reportLanguage, solvedMap]);

  const lockdownEnabled = Boolean(selectedSlug && currentChallenge && reviewMode === "interview" && !evaluationResponse);
  const lockdown = useExamLockdown({
    enabled: lockdownEnabled,
    durationSeconds: 20 * 60,
    onTimeExpired: () => {
      handleSubmitReviewRef();
    },
  });
  telemetryRef.current = lockdown.telemetry;

  const handleSelectChallenge = async (slug: string, interviewMode = false) => {
    setSelectedSlug(slug);
    setReviewMode(interviewMode ? "interview" : "practice");
    setIsLoadingDetail(true);
    setComments([]);
    setEvaluationResponse(null);
    setShowFollowUpModal(false);

    try {
      const detail = await fetchChallenge(slug);
      setCurrentChallenge(detail);
      localStorage.setItem("codereview_last_slug", slug);
      trackAnalyticsEvent("challenge_open", { challenge_slug: slug });
    } catch (err: any) {
      setError(err.message || `Failed to load challenge ${slug}`);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleBackToHub = () => {
    lockdown.exitFullscreen();
    setReviewMode("practice");
    setSelectedSlug(null);
    setCurrentChallenge(null);
    setComments([]);
    setEvaluationResponse(null);
    setShowFollowUpModal(false);
  };

  const handleSaveComment = (newComment: UserComment) => {
    setComments((prev) => {
      const filtered = prev.filter(
        (c) => !(c.line_number === newComment.line_number && c.file_path === newComment.file_path)
      );
      return [...filtered, newComment].sort((a, b) => a.line_number - b.line_number);
    });
  };

  const handleDeleteComment = (lineNumber: number, filePath?: string) => {
    setComments((prev) =>
      prev.filter((c) => !(c.line_number === lineNumber && (!filePath || c.file_path === filePath)))
    );
  };

  const handleSubmitFollowUp = async (answers: { question: string; answer: string }[]) => {
    if (!evaluationResponse?.submission_id || !currentChallenge) {
      setShowFollowUpModal(false);
      return;
    }

    setIsSubmittingFollowUp(true);
    try {
      const token = await getAuthToken().catch(() => null);
      const res = await submitFollowUp(
        evaluationResponse.submission_id,
        answers,
        reportLanguage,
        token
      );
      setEvaluationResponse((prev) =>
        prev ? { ...prev, evaluation: res.evaluation } : prev
      );
      const updatedSolved: Record<string, SolvedRecord> = {
        ...solvedMap,
        [currentChallenge.id]: {
          score: res.evaluation.score,
          snr: res.evaluation.snr_rating,
          timestamp: new Date().toISOString(),
          submissionId: res.submission_id,
        },
      };
      setSolvedMap(updatedSolved);
      localStorage.setItem(STORAGE_SOLVED_KEY, JSON.stringify(updatedSolved));
      setShowFollowUpModal(false);
    } catch (err: any) {
      setError(err.message || "שגיאה בשליחת תשובות ההמשך");
      setShowFollowUpModal(false);
    } finally {
      setIsSubmittingFollowUp(false);
    }
  };

  const handleNextChallenge = () => {
    if (!currentChallenge || challenges.length === 0) return;
    const currentIndex = challenges.findIndex((c) => c.slug === currentChallenge.slug);
    const nextIndex = (currentIndex + 1) % challenges.length;
    handleSelectChallenge(challenges[nextIndex].slug, false);
  };

  const handleOpenReport = (submissionId: string) => {
    lockdown.exitFullscreen();
    window.location.hash = `#/report/${submissionId}`;
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      setIsGuestMode(false);
      setAuthUser(null);
      setSelectedSlug(null);
      setCurrentChallenge(null);
    }
  };

  // Admin Dashboard Route (#/admin)
  if (isAdminRoute) {
    return (
      <AdminPage
        authUser={authUser}
        onLoginWithGithub={signInWithGithub}
        onBackHome={() => {
          window.location.hash = "";
          setIsAdminRoute(false);
        }}
        onOpenReport={handleOpenReport}
      />
    );
  }

  // Shareable Candidate Scorecard view works directly via #/report/:id
  if (reportId) {
    return (
      <ReportPage
        submissionId={reportId}
        onBackHome={() => {
          window.location.hash = "";
          setReportId(null);
        }}
      />
    );
  }

  if (isAuthChecking || isLoadingChallenges) {
    return (
      <div className="cr-loading-screen">
        <span className="cr-spinner" />
        <p>טוען את CodeReview Arena...</p>
      </div>
    );
  }

  if (!authUser && !isGuestMode) {
    return (
      <LoginPage
        onLoginWithGithub={signInWithGithub}
        onContinueAsGuest={() => setIsGuestMode(true)}
      />
    );
  }

  const lockdownBanner = lockdownEnabled ? (
    <div className={`ws-lockdown-bar ${lockdown.warningMessage ? "warning" : ""}`}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <strong>Interview Lockdown</strong>
        <span className="num-tabular">
          נותר זמן: <strong className="ltr-mono">{formatCountdown(lockdown.secondsLeft)}</strong>
        </span>
        {lockdown.warningMessage && <span>{lockdown.warningMessage}</span>}
      </div>
      <div>
        {!lockdown.isFullscreen && (
          <button type="button" className="btn" style={{ padding: "3px 8px", fontSize: "11.5px" }} onClick={lockdown.enterFullscreen}>
            חזור למסך מלא
          </button>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div className="cr-app-container">
      {error && (
        <div className="cr-flash-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-icon" onClick={() => setError(null)} aria-label="סגור שגיאה">
            ✕
          </button>
        </div>
      )}

      {selectedSlug && currentChallenge ? (
        isLoadingDetail ? (
          <div className="cr-loading-screen">
            <span className="cr-spinner" />
            <p>טוען אתגר ומפרט טכני...</p>
          </div>
        ) : (
          <Workspace
            challenge={currentChallenge}
            comments={comments}
            authUser={authUser}
            solvedRecord={solvedMap[currentChallenge.id]}
            isSubmitting={isSubmitting}
            evaluationResponse={evaluationResponse}
            reportLanguage={reportLanguage}
            onChangeReportLanguage={setReportLanguage}
            showFollowUpModal={showFollowUpModal}
            isSubmittingFollowUp={isSubmittingFollowUp}
            onSubmitFollowUp={handleSubmitFollowUp}
            onSkipFollowUp={() => setShowFollowUpModal(false)}
            mode={reviewMode}
            onToggleInterviewMode={() =>
              setReviewMode((m) => (m === "interview" ? "practice" : "interview"))
            }
            lockdownBanner={lockdownBanner}
            lockdownNoPaste={lockdownEnabled}
            telemetry={lockdown.telemetry}
            onOpenReport={handleOpenReport}
            onBackToHub={handleBackToHub}
            onSaveComment={handleSaveComment}
            onDeleteComment={handleDeleteComment}
            onSubmitReview={handleSubmitReviewRef}
            onNextChallenge={handleNextChallenge}
          />
        )
      ) : (
        <HubPage
          challenges={challenges}
          tracks={tracks}
          solvedMap={solvedMap}
          authUser={authUser}
          showAdminLink={authUser?.username?.toLowerCase() === "davidkorenblit"}
          onOpenAdmin={() => {
            window.location.hash = "#/admin";
          }}
          onSelectChallenge={handleSelectChallenge}
          onSignOut={handleSignOut}
          onLoginWithGithub={signInWithGithub}
        />
      )}
    </div>
  );
}

export default App;
