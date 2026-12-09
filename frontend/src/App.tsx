// ============================================================================
// CodeReview Arena - Main Application Controller (v2.0)
// Flow: Gatekeeper (LoginPage) -> Hub / Tracks -> PR Diff Workspace + Follow-up
// ============================================================================

import { useState, useEffect } from "react";
import { LoginPage } from "./pages/LoginPage";
import { HubPage } from "./pages/HubPage";
import { Workspace } from "./components/Workspace";
import {
  ChallengeMetadata,
  ChallengeDetail,
  UserComment,
  SubmitReviewResponse,
  SolvedRecord,
  AuthUser,
  ReportLanguage,
} from "./types";
import {
  fetchChallenges,
  fetchChallenge,
  submitReview,
  submitFollowUp,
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
  const [currentChallenge, setCurrentChallenge] = useState<ChallengeDetail | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Review, Rubric & Follow-up State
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

  // Solved Map from LocalStorage
  const [solvedMap, setSolvedMap] = useState<Record<string, SolvedRecord>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SOLVED_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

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
        const list = await fetchChallenges();
        setChallenges(list);
      } catch (err: any) {
        setError(err.message || "Failed to load challenges from API");
      } finally {
        setIsLoadingChallenges(false);
      }
    }
    init();
  }, []);

  const handleSelectChallenge = async (slug: string) => {
    setSelectedSlug(slug);
    setIsLoadingDetail(true);
    setComments([]);
    setEvaluationResponse(null);
    setShowFollowUpModal(false);

    try {
      const detail = await fetchChallenge(slug);
      setCurrentChallenge(detail);
      localStorage.setItem("codereview_last_slug", slug);
    } catch (err: any) {
      setError(err.message || `Failed to load challenge ${slug}`);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleBackToHub = () => {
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

  const handleSubmitReview = async () => {
    if (!currentChallenge || comments.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const token = await getAuthToken().catch(() => null);
      const result = await submitReview(currentChallenge.slug, comments, {
        userId: authUser?.id,
        authToken: token,
        mode: "practice",
        reportLanguage,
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
    handleSelectChallenge(challenges[nextIndex].slug);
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

  return (
    <div className="cr-app-container">
      {error && (
        <div className="cr-flash-error">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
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
            onBackToHub={handleBackToHub}
            onSaveComment={handleSaveComment}
            onDeleteComment={handleDeleteComment}
            onSubmitReview={handleSubmitReview}
            onNextChallenge={handleNextChallenge}
          />
        )
      ) : (
        <HubPage
          challenges={challenges}
          solvedMap={solvedMap}
          authUser={authUser}
          onSelectChallenge={handleSelectChallenge}
          onSignOut={handleSignOut}
          onLoginWithGithub={signInWithGithub}
        />
      )}
    </div>
  );
}

export default App;
