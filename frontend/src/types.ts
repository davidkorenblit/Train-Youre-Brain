// ============================================================================
// CodeReview Arena - Frontend TypeScript Types (v2.0)
// ============================================================================

export type Severity = "Critical" | "High" | "Medium" | "Low";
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
  severity: Severity;
  comment: string;
  suggested_fix?: string;
}

export interface ChallengeMetadata {
  id: string;
  title: string;
  slug: string;
  level: 1 | 2 | 3 | 4;
  language: string;
  context_prompt: string;
  tags?: string[];
  is_active: boolean;
  created_at: string;
}

export interface ChallengeDetail extends ChallengeMetadata {
  base_code?: string | null;
  buggy_code: string;
  pr_files?: PRFile[] | null;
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
  rubric?: RubricScores;
  followup_questions?: string[];
  followup_summary?: string;
  report_language?: ReportLanguage;
}

export interface SubmitReviewResponse {
  success: boolean;
  submission_id: string;
  challenge_id: string;
  evaluation: ReviewEvaluation;
  solution_code: string;
  created_at: string;
}

export interface SubmitFollowUpResponse {
  success: boolean;
  submission_id: string;
  followup_qa: FollowUpQA[];
  evaluation: ReviewEvaluation;
  fallback_used?: boolean;
}

export interface SolvedRecord {
  score: number;
  snr: string;
  timestamp: string;
  submissionId?: string;
}

export interface AuthUser {
  id: string;
  email?: string;
  username: string;
  avatar_url?: string;
}

export interface TrackChallengeItem {
  step_order: number;
  challenge: ChallengeMetadata;
}

export interface InterviewTrack {
  id: string;
  slug: string;
  title_he: string;
  title_en: string;
  description_he: string;
  category: string;
  difficulty: string;
  estimated_minutes: number;
  order_index: number;
  challenges: TrackChallengeItem[];
}
