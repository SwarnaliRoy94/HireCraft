import { Role } from "@/types/exam";

export const roleLabels: Record<Role, string> = {
  employer: "Employer",
  candidate: "Candidate",
};

export const questionTypeOptions = [
  { label: "MCQ", value: "radio" },
  { label: "Checkbox", value: "checkbox" },
  { label: "Text", value: "text" },
] as const;

export const examQuestionTypeOptions = [
  ...questionTypeOptions,
  { label: "All Types (MCQ + Checkbox + Text)", value: "mixed" },
] as const;

export const examDurationOptions = [15, 30, 45, 60, 90, 120];
