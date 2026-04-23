import { CandidateSubmission, Exam, ExamAnswerValue, QuestionType, Role, UserSession } from "@/types/exam";

const candidatePool = [
  { id: "c-1", name: "Alina Rahman", email: "candidate@hirecraft.io" },
  { id: "c-2", name: "Shamim Akter", email: "shamim@hirecraft.io" },
  { id: "c-3", name: "Tanvir Hasan", email: "tanvir@hirecraft.io" },
  { id: "c-4", name: "Nadia Karim", email: "nadia@hirecraft.io" },
];

const employerPool = [
  { id: "e-1", name: "employer", email: "employer@hirecraft.io" },
  { id: "e-2", name: "hr", email: "hr@hirecraft.io" },
];

const employerAuthUsers: Array<{ email: string; role: Role; name: string }> = employerPool.map((employer) => ({
  email: employer.email,
  role: "employer" as const,
  name: employer.name,
}));

interface SeedQuestion {
  title: string;
  type: QuestionType;
  options?: string[];
}

declare global {
  var __hireCraftMockExams: Exam[] | undefined;
  var __hireCraftMockSubmissionsByExam: Map<string, CandidateSubmission[]> | undefined;
  var __hireCraftMockEmployerVisibleExamIds: Set<string> | undefined;
}

function createQuestions(examPrefix: string, seeds: SeedQuestion[]): Exam["questions"] {
  return seeds.map((seed, questionIndex) => {
    const questionId = examPrefix + "-q-" + (questionIndex + 1);

    return {
      id: questionId,
      title: seed.title,
      type: seed.type,
      options: (seed.options ?? []).map((label, optionIndex) => ({
        id: questionId + "-o-" + (optionIndex + 1),
        label,
      })),
    };
  });
}

const frontendFundamentalsSeeds: SeedQuestion[] = [
  {
    title: "Which hook should you use for running side effects after render?",
    type: "radio",
    options: ["useEffect", "useMemo", "useId", "useRef"],
  },
  {
    title: "Select semantic HTML elements that improve accessibility.",
    type: "checkbox",
    options: ["<main>", "<article>", "<section>", "<div>"],
  },
  {
    title: "Explain in your own words how the virtual DOM helps React update the UI efficiently.",
    type: "text",
  },
  {
    title: "Which CSS property controls the stacking order of positioned elements?",
    type: "radio",
    options: ["z-index", "overflow", "opacity", "display"],
  },
  {
    title: "Which options can help reduce unnecessary React re-renders?",
    type: "checkbox",
    options: ["React.memo", "useMemo", "useCallback", "setInterval in render"],
  },
  {
    title: "Describe two practical ways to improve Largest Contentful Paint (LCP) on a dashboard page.",
    type: "text",
  },
  {
    title: "What is the main purpose of an aria-label attribute?",
    type: "radio",
    options: ["Provide accessible name for assistive tech", "Increase SEO score", "Apply custom CSS", "Enable lazy loading"],
  },
  {
    title: "Pick frontend performance techniques that are commonly useful.",
    type: "checkbox",
    options: ["Code splitting", "Image optimization", "Tree shaking", "Inline all scripts in head"],
  },
  {
    title: "Compare SSR and CSR for an exam dashboard in terms of UX and SEO.",
    type: "text",
  },
  {
    title: "Why should list items in React have stable keys?",
    type: "radio",
    options: ["To preserve identity during reconciliation", "To make CSS work", "To prevent API calls", "To avoid TypeScript errors"],
  },
  {
    title: "Select CSS units that are relative.",
    type: "checkbox",
    options: ["rem", "em", "%", "px"],
  },
  {
    title: "How would you design form validation for a timed exam form with good UX?",
    type: "text",
  },
  {
    title: "What is a primary benefit of dynamic import in Next.js?",
    type: "radio",
    options: ["Smaller initial bundle", "Automatic database indexing", "Faster DNS lookup", "Improved SQL performance"],
  },
  {
    title: "Which browser storage options can keep client-side data?",
    type: "checkbox",
    options: ["localStorage", "sessionStorage", "IndexedDB", "HTTP cache headers"],
  },
  {
    title: "Describe event delegation and where you might use it in a questionnaire UI.",
    type: "text",
  },
  {
    title: "Which web-vitals metric measures first visible content rendering?",
    type: "radio",
    options: ["FCP", "CLS", "TTFB", "INP"],
  },
  {
    title: "Choose accessibility checks every candidate-facing form should pass.",
    type: "checkbox",
    options: ["Keyboard navigation", "Label-input association", "Sufficient color contrast", "Autoplay audio on load"],
  },
  {
    title: "Differentiate debounce and throttle with one frontend example each.",
    type: "text",
  },
  {
    title: "What usually causes a React component to re-render?",
    type: "radio",
    options: ["State or props change", "Changing file name", "Browser zoom", "Unused import"],
  },
  {
    title: "Outline a clean folder structure for reusable components and feature modules in a Next.js app.",
    type: "text",
  },
];

const reactArchitectureSeeds: SeedQuestion[] = [
  {
    title: "In Next.js App Router, where should shared layout UI live?",
    type: "radio",
    options: ["layout.tsx", "middleware.ts", "route.ts", "instrumentation.ts"],
  },
  {
    title: "Select good patterns for scalable React architecture.",
    type: "checkbox",
    options: ["Feature-based modules", "Container/presentational split", "Shared hooks", "All logic in one component"],
  },
  {
    title: "How would you separate domain logic from presentational concerns in an exam module?",
    type: "text",
  },
  {
    title: "Which tool is most suitable for server-state caching in this stack?",
    type: "radio",
    options: ["React Query", "useRef", "CSS Modules", "Intl API"],
  },
  {
    title: "Choose responsibilities that belong in custom hooks.",
    type: "checkbox",
    options: ["Timer lifecycle", "Behavior tracking events", "Data fetching orchestration", "Rendering footer logo"],
  },
  {
    title: "Describe how you would design a resilient auto-submit flow when the exam timer ends.",
    type: "text",
  },
  {
    title: "Which approach best avoids prop drilling in deeply nested trees?",
    type: "radio",
    options: ["Context + custom hook", "Global CSS", "Inline SVG", "Hard-coded constants"],
  },
  {
    title: "Pick techniques that help prevent stale state bugs.",
    type: "checkbox",
    options: ["Functional state updates", "Derived state carefully", "Memoized selectors", "Mutating objects directly"],
  },
  {
    title: "How would you version API contracts between frontend and backend for candidate exam submissions?",
    type: "text",
  },
  {
    title: "What is the key value of React Error Boundaries?",
    type: "radio",
    options: ["Isolate UI crashes", "Reduce bundle size", "Increase frame rate", "Replace server logs"],
  },
  {
    title: "Select code quality practices expected in a production React codebase.",
    type: "checkbox",
    options: ["Consistent linting", "Reusable components", "Testable units", "Copy-paste business rules"],
  },
  {
    title: "Explain how you would design an offline-friendly answer persistence strategy.",
    type: "text",
  },
  {
    title: "Which rendering approach is usually best for a live countdown exam UI?",
    type: "radio",
    options: ["Client components with controlled state", "Static HTML only", "Image sprites", "Server-only without hydration"],
  },
  {
    title: "Which concerns should be logged for exam integrity monitoring?",
    type: "checkbox",
    options: ["Tab switches", "Fullscreen exits", "Submission latency", "Candidate favorite color"],
  },
  {
    title: "How would you test a multi-step question flow with skip and save behavior?",
    type: "text",
  },
  {
    title: "What is a practical reason to use optimistic updates carefully?",
    type: "radio",
    options: ["To keep UI responsive while handling rollback", "To avoid all API calls", "To skip validation", "To replace type safety"],
  },
  {
    title: "Choose patterns that improve long-term maintainability.",
    type: "checkbox",
    options: ["Clear module boundaries", "Small focused components", "Shared utilities", "Hidden side effects"],
  },
  {
    title: "Describe a strategy to prevent duplicate submissions when users double-click submit.",
    type: "text",
  },
  {
    title: "Which solution best centralizes auth session state in this project?",
    type: "radio",
    options: ["Zustand store", "CSS variables", "Markdown files", "Static JSON"],
  },
  {
    title: "How would you structure review-ready pull requests so another engineer can quickly audit risks and behavior changes?",
    type: "text",
  },
];

const typeScriptEssentialsSeeds: SeedQuestion[] = [
  {
    title: "Which utility type makes every property optional?",
    type: "radio",
    options: ["Partial<T>", "Required<T>", "Readonly<T>", "Pick<T, K>"],
  },
  {
    title: "Select valid TypeScript primitive types.",
    type: "checkbox",
    options: ["string", "number", "boolean", "component"],
  },
  {
    title: "Explain the difference between an interface and a type alias in your own words.",
    type: "text",
  },
  {
    title: "What does the `unknown` type force you to do before usage?",
    type: "radio",
    options: ["Narrow the value", "Cast to any automatically", "Skip runtime checks", "Disable linting"],
  },
  {
    title: "Choose statements that are true about union types.",
    type: "checkbox",
    options: ["They represent one of multiple types", "They can be narrowed with guards", "They replace all interfaces", "They support discriminated patterns"],
  },
  {
    title: "How would you design a strongly typed exam answer map for radio, checkbox, and text responses?",
    type: "text",
  },
  {
    title: "Which keyword marks a property as read-only?",
    type: "radio",
    options: ["readonly", "const", "immutable", "strict"],
  },
  {
    title: "Select good examples of type narrowing.",
    type: "checkbox",
    options: ["typeof checks", "Array.isArray", "in operator", "Random type assertion"],
  },
  {
    title: "Describe when you would use generics in API utility functions.",
    type: "text",
  },
  {
    title: "Which setting helps catch potential `null` and `undefined` issues at compile time?",
    type: "radio",
    options: ["strictNullChecks", "noEmit", "target", "removeComments"],
  },
  {
    title: "Choose benefits of using enums or literal unions for status values.",
    type: "checkbox",
    options: ["Better autocomplete", "Safer branching", "Fewer typo bugs", "Automatic network retries"],
  },
  {
    title: "How would you type an async function that returns either exam data or a typed error object?",
    type: "text",
  },
  {
    title: "What does `Record<K, V>` represent?",
    type: "radio",
    options: ["Object map from keys to values", "Readonly tuple", "Function overload", "Conditional type only"],
  },
  {
    title: "Select utility types that can transform object shapes.",
    type: "checkbox",
    options: ["Pick", "Omit", "Partial", "Promise"],
  },
  {
    title: "Write a short strategy for keeping API response types in sync with backend contracts.",
    type: "text",
  },
  {
    title: "Which operator is used to assert that a value is not null or undefined?",
    type: "radio",
    options: ["!", "?.", "??", "as const"],
  },
  {
    title: "Pick practices that reduce unsafe `any` usage.",
    type: "checkbox",
    options: ["Use unknown + guards", "Enable strict mode", "Define interfaces", "Cast everything to any"],
  },
  {
    title: "Explain how discriminated unions improve reducer or state-machine logic.",
    type: "text",
  },
  {
    title: "Which TypeScript feature allows type-safe function signatures with variable inputs?",
    type: "radio",
    options: ["Function overloads", "CSS modules", "Decorators only", "Webpack alias"],
  },
  {
    title: "How would you type and validate a candidate submission payload before sending it to the server?",
    type: "text",
  },
];

const problemSolvingSeeds: SeedQuestion[] = [
  {
    title: "A train covers 180 km in 3 hours. What is its average speed?",
    type: "radio",
    options: ["60 km/h", "50 km/h", "70 km/h", "90 km/h"],
  },
  {
    title: "If 20% of a number is 50, what is the number?",
    type: "radio",
    options: ["250", "200", "300", "150"],
  },
  {
    title: "Select the numbers that are prime.",
    type: "checkbox",
    options: ["11", "13", "15", "17"],
  },
  {
    title: "Describe a quick method to check whether a number is divisible by 9.",
    type: "text",
  },
  {
    title: "What is the next number in the sequence: 2, 6, 12, 20, ?",
    type: "radio",
    options: ["30", "28", "32", "26"],
  },
  {
    title: "Pick all equivalent fractions to 1/2.",
    type: "checkbox",
    options: ["2/4", "3/6", "4/8", "5/8"],
  },
  {
    title: "How would you estimate 49 × 51 mentally in under 10 seconds?",
    type: "text",
  },
  {
    title: "A shop gives 10% discount on 800. What is the final price?",
    type: "radio",
    options: ["720", "700", "760", "680"],
  },
  {
    title: "Select all true statements about even numbers.",
    type: "checkbox",
    options: ["Divisible by 2", "Can end with 0", "Always prime", "May be negative"],
  },
  {
    title: "Write one strategy to avoid mistakes in multi-step word problems.",
    type: "text",
  },
  {
    title: "If 5 workers finish a task in 12 days, how many days for 10 workers (same productivity)?",
    type: "radio",
    options: ["6", "8", "10", "12"],
  },
  {
    title: "Choose all multiples of 6.",
    type: "checkbox",
    options: ["18", "24", "30", "35"],
  },
  {
    title: "Explain how you would solve ratio problems using a unit method.",
    type: "text",
  },
  {
    title: "What is 15% of 240?",
    type: "radio",
    options: ["36", "30", "24", "40"],
  },
  {
    title: "Select all values greater than 3/4.",
    type: "checkbox",
    options: ["0.8", "5/6", "0.7", "3/5"],
  },
  {
    title: "Describe one real-world use of percentages in decision making.",
    type: "text",
  },
  {
    title: "A rectangle has length 12 and width 5. What is its area?",
    type: "radio",
    options: ["60", "34", "24", "17"],
  },
  {
    title: "Pick all numbers that are perfect squares.",
    type: "checkbox",
    options: ["16", "25", "27", "36"],
  },
  {
    title: "Which number is the odd one out: 14, 21, 28, 35?",
    type: "radio",
    options: ["14", "21", "28", "35"],
  },
  {
    title: "How would you quickly verify your final answer is reasonable before submission?",
    type: "text",
  },
];

const seededExams: Exam[] = [
  {
    id: "exam-101",
    title: "Frontend Fundamentals",
    totalCandidates: 40,
    totalSlots: 2,
    questionSets: 1,
    questionType: "radio",
    startTime: new Date(Date.now() - 3_600_000).toISOString(),
    endTime: new Date(Date.now() + 7_200_000).toISOString(),
    duration: 40,
    negativeMarking: true,
    candidates: candidatePool,
    questions: createQuestions("ff", frontendFundamentalsSeeds),
  },
  {
    id: "exam-102",
    title: "React Architecture Challenge",
    totalCandidates: 25,
    totalSlots: 1,
    questionSets: 2,
    questionType: "text",
    startTime: new Date(Date.now() - 1_800_000).toISOString(),
    endTime: new Date(Date.now() + 10_800_000).toISOString(),
    duration: 50,
    negativeMarking: false,
    candidates: candidatePool,
    questions: createQuestions("ra", reactArchitectureSeeds),
  },
  {
    id: "exam-103",
    title: "TypeScript Essentials",
    totalCandidates: 30,
    totalSlots: 2,
    questionSets: 1,
    questionType: "checkbox",
    startTime: new Date(Date.now() - 2_400_000).toISOString(),
    endTime: new Date(Date.now() + 9_000_000).toISOString(),
    duration: 45,
    negativeMarking: true,
    candidates: candidatePool,
    questions: createQuestions("ts", typeScriptEssentialsSeeds),
  },
  {
    id: "exam-104",
    title: "Problem Solving Aptitude",
    totalCandidates: 20,
    totalSlots: 1,
    questionSets: 1,
    questionType: "text",
    startTime: new Date(Date.now() - 1_200_000).toISOString(),
    endTime: new Date(Date.now() + 6_600_000).toISOString(),
    duration: 35,
    negativeMarking: false,
    candidates: candidatePool,
    questions: createQuestions("ps", problemSolvingSeeds),
  },
];

const exams = globalThis.__hireCraftMockExams ?? seededExams;
const submissionsByExam = globalThis.__hireCraftMockSubmissionsByExam ?? new Map<string, CandidateSubmission[]>();
const employerVisibleExamIds =
  globalThis.__hireCraftMockEmployerVisibleExamIds ?? new Set<string>();

globalThis.__hireCraftMockExams = exams;
globalThis.__hireCraftMockSubmissionsByExam = submissionsByExam;
globalThis.__hireCraftMockEmployerVisibleExamIds = employerVisibleExamIds;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toDisplayName(email: string, role: Role) {
  const localPart = email.split("@")[0] ?? "";
  const words = localPart
    .split(/[._-]+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1));

  if (words.length > 0) {
    return words.join(" ");
  }

  return role === "candidate" ? "Candidate User" : "Employer User";
}

function normalizeAnswer(value: ExamAnswerValue | undefined) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.slice().sort().join("|");
  return "";
}

function scoreAnswer(type: QuestionType, answer: ExamAnswerValue | undefined): number {
  if (type === "text") {
    return typeof answer === "string" && answer.trim().length >= 6 ? 1 : 0;
  }

  if (type === "radio") {
    return normalizeAnswer(answer).length > 0 ? 1 : 0;
  }

  return Array.isArray(answer) && answer.length > 0 ? 1 : 0;
}

export const mockDb = {
  login(email: string, password: string, expectedRole?: Role): UserSession | null {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();

    if (!emailRegex.test(normalizedEmail)) {
      return null;
    }

    // Mirror frontend password validation rules on the server-side mock auth.
    if (normalizedPassword.length < 4) {
      return null;
    }

    const employerUser = employerAuthUsers.find((item) => item.email === normalizedEmail);

    // Known employer emails should always authenticate as employer,
    // even when coming from a generic or candidate login route.
    if (employerUser) {
      return {
        email: normalizedEmail,
        role: "employer",
        name: employerUser.name || toDisplayName(normalizedEmail, "employer"),
      };
    }

    if (expectedRole === "employer") {
      return null;
    }

    if (expectedRole === "candidate") {
      return {
        email: normalizedEmail,
        role: "candidate",
        name: toDisplayName(normalizedEmail, "candidate"),
      };
    }

    // Role-agnostic or candidate flow: non-employer emails become candidate.
    return {
      email: normalizedEmail,
      role: "candidate",
      name: toDisplayName(normalizedEmail, "candidate"),
    };
  },

  listEmployerExams() {
    return exams
      .filter((exam) => employerVisibleExamIds.has(exam.id))
      .map((exam) => ({
      id: exam.id,
      title: exam.title,
      candidates: exam.totalCandidates,
      questionSets: exam.questionSets,
      examSlots: exam.totalSlots,
      }));
  },

  listCandidateExams(candidateEmail: string) {
    const matchedExams = exams.filter((exam) =>
      exam.candidates.some((candidate) => candidate.email === candidateEmail),
    );
    const source = matchedExams.length > 0 ? matchedExams : exams;

    return source.map((exam) => ({
      id: exam.id,
      title: exam.title,
      duration: exam.duration,
      questions: exam.questions.length,
      negativeMarking: exam.negativeMarking,
    }));
  },

  findExam(examId: string) {
    return exams.find((exam) => exam.id === examId) ?? null;
  },

  listSubmissions(examId: string) {
    return submissionsByExam.get(examId) ?? [];
  },

  createExam(payload: Omit<Exam, "id" | "candidates">) {
    const exam: Exam = {
      ...payload,
      id: "exam-" + Math.floor(100 + Math.random() * 900),
      candidates: candidatePool.slice(0, Math.min(candidatePool.length, payload.totalCandidates)),
    };

    exams.unshift(exam);
    employerVisibleExamIds.add(exam.id);
    return exam;
  },

  submitExam(
    examId: string,
    candidateEmail: string,
    answers: Record<string, ExamAnswerValue>,
    tabSwitches: number,
    fullscreenExits: number,
  ) {
    const exam = this.findExam(examId);

    if (!exam) {
      return null;
    }

    const candidate = exam.candidates.find((item) => item.email === candidateEmail);

    const total = exam.questions.length;
    const rawScore = exam.questions.reduce((score, question) => {
      return score + scoreAnswer(question.type, answers[question.id]);
    }, 0);

    const penalty = exam.negativeMarking ? Math.min(total, Math.floor((tabSwitches + fullscreenExits) / 2)) : 0;
    const finalScore = Math.max(0, rawScore - penalty);

    const record: CandidateSubmission = {
      candidateEmail,
      candidateName: candidate?.name ?? "Candidate",
      submittedAt: new Date().toISOString(),
      score: finalScore,
      total,
      tabSwitches,
      fullscreenExits,
    };

    const current = submissionsByExam.get(examId) ?? [];
    submissionsByExam.set(examId, [record, ...current]);

    return {
      score: finalScore,
      total,
      warningCount: tabSwitches + fullscreenExits,
    };
  },
};
