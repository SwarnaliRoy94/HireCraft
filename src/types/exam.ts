export type Role = "employer" | "candidate";

export type QuestionType = "radio" | "checkbox" | "text";
export type ExamQuestionType = QuestionType | "mixed";

export interface UserSession {
  email: string;
  role: Role;
  name: string;
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface ExamQuestion {
  id: string;
  title: string;
  type: QuestionType;
  options: QuestionOption[];
}

export interface CandidateRecord {
  id: string;
  name: string;
  email: string;
}

export interface Exam {
  id: string;
  title: string;
  totalCandidates: number;
  totalSlots: number;
  questionSets: number;
  questionType: ExamQuestionType;
  startTime: string;
  endTime: string;
  duration: number;
  negativeMarking: boolean;
  candidates: CandidateRecord[];
  questions: ExamQuestion[];
}

export interface EmployerExamCard {
  id: string;
  title: string;
  candidates: number;
  questionSets: number;
  examSlots: number;
}

export interface CandidateExamCard {
  id: string;
  title: string;
  duration: number;
  questions: number;
  negativeMarking: boolean;
}

export type ExamAnswerValue = string | string[];

export interface SubmissionInput {
  examId: string;
  candidateEmail: string;
  answers: Record<string, ExamAnswerValue>;
  tabSwitches: number;
  fullscreenExits: number;
}

export interface SubmissionResult {
  score: number;
  total: number;
  warningCount: number;
}

export interface CandidateSubmission {
  candidateEmail: string;
  candidateName: string;
  submittedAt: string;
  score: number;
  total: number;
  tabSwitches: number;
  fullscreenExits: number;
}
