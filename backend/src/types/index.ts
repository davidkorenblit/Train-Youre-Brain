// ============================================================================
// CodeReview Arena - Shared Backend TypeScript Types (v2.0)
// ============================================================================

export type Bindings = {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  SUPABASE_SECRET_KEY?: string;
  GEMINI_API_KEY: string;
  GEMINI_MODEL?: string;
  ADMIN_GITHUB_USERNAME?: string;
  ADMIN_SESSION_SECRET?: string;
};

export type ReportLanguage = "he" | "en";
export type ReviewMode = "practice" | "interview" | "assessment";
export type HireSignal = "Strong Hire" | "Hire" | "Leaning No" | "No Hire";
export type SeniorityEstimate = "Junior" | "Mid-Level" | "Senior" | "Staff+";

export interface PRFile {
  path: string;
  language: string;
  base_code?: string;
  buggy_code: string;
  fixed_code?: string;
}

export interface UserComment {
  file_path?: string;
  line_number: number;
  severity: "Critical" | "High" | "Medium" | "Low";
  comment: string;
  suggested_fix?: string;
}

export interface GoldenBug {
  file_path?: string;
  line_number: number;
  severity: string;
  bug_description: string;
  suggested_fix?: string;
}

export interface RubricScores {
  bug_detection: number;
  signal_to_noise: number;
  solution_quality: number;
  communication: number;
  hire_signal: HireSignal;
  seniority_estimate: SeniorityEstimate;
}

export interface FollowUpQA {
  question: string;
  answer: string;
  ai_note?: string;
}

export interface IntegrityTelemetry {
  duration_sec?: number;
  tab_switches?: number;
  fullscreen_exits?: number;
  copy_paste_attempts?: number;
}

export interface ReviewEvaluation {
  score: number;
  true_positives: string[];
  false_positives: string[];
  false_negatives: string[];
  snr_rating: "Excellent" | "Good" | "Needs Improvement";
  ai_feedback: string;
  suggested_fix_review: string;
  rubric: RubricScores;
  followup_questions: string[];
  followup_summary?: string;
  report_language: ReportLanguage;
}

export interface SubmitReviewPayload {
  comments: UserComment[];
  user_id?: string;
  mode?: ReviewMode;
  report_language?: ReportLanguage;
  integrity_telemetry?: IntegrityTelemetry;
}

export interface SubmitFollowUpPayload {
  answers: { question: string; answer: string }[];
  report_language?: ReportLanguage;
}

export interface SubmitReviewResponse {
  submission_id: string;
  challenge_id: string;
  evaluation: ReviewEvaluation;
  solution_code: string;
  created_at: string;
}
