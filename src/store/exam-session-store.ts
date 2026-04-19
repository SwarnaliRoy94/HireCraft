"use client";

import { ExamAnswerValue } from "@/types/exam";
import { create } from "zustand";

interface ExamSessionState {
  examId: string | null;
  answers: Record<string, ExamAnswerValue>;
  tabSwitches: number;
  fullscreenExits: number;
  warningCount: number;
  startSession: (examId: string) => void;
  setAnswer: (questionId: string, value: ExamAnswerValue) => void;
  incrementTabSwitches: () => void;
  incrementFullscreenExits: () => void;
  resetSession: () => void;
}

export const useExamSessionStore = create<ExamSessionState>((set) => ({
  examId: null,
  answers: {},
  tabSwitches: 0,
  fullscreenExits: 0,
  warningCount: 0,
  startSession: (examId) =>
    set({
      examId,
      answers: {},
      tabSwitches: 0,
      fullscreenExits: 0,
      warningCount: 0,
    }),
  setAnswer: (questionId, value) =>
    set((state) => ({ answers: { ...state.answers, [questionId]: value } })),
  incrementTabSwitches: () =>
    set((state) => ({
      tabSwitches: state.tabSwitches + 1,
      warningCount: state.warningCount + 1,
    })),
  incrementFullscreenExits: () =>
    set((state) => ({
      fullscreenExits: state.fullscreenExits + 1,
      warningCount: state.warningCount + 1,
    })),
  resetSession: () =>
    set({
      examId: null,
      answers: {},
      tabSwitches: 0,
      fullscreenExits: 0,
      warningCount: 0,
    }),
}));
