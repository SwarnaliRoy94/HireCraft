"use client";

import { BackToDashboardButton } from "@/components/exam/back-to-dashboard-button";
import { ExamQuestionView } from "@/components/exam/exam-question";
import { ExamStatusCard } from "@/components/exam/exam-status-card";
import { CandidateFooter } from "@/components/layout/candidate-footer";
import { CandidateTopbar } from "@/components/layout/candidate-topbar";
import { CandidateUserMenu } from "@/components/layout/candidate-user-menu";
import { SaveContinueButton } from "@/components/ui/save-continue-button";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { useBehaviorTracking } from "@/hooks/use-behavior-tracking";
import { useExamTimer } from "@/hooks/use-exam-timer";
import { useExamDetailsQuery, useSubmitExamMutation } from "@/lib/api/hooks";
import { secondsToClock, toDisplayNameFromEmail } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { ExamAnswerValue } from "@/types/exam";
import { LogOut, Maximize2, Minimize2, TriangleAlert } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export default function CandidateExamPage() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  const { hydrated, session } = useAuthGuard("candidate", "/login");
  const params = useParams();
  const examIdValue = params.id;
  const examId = Array.isArray(examIdValue) ? examIdValue[0] : examIdValue;

  const examQuery = useExamDetailsQuery(examId ?? "");
  const submitMutation = useSubmitExamMutation();
  const displayName = toDisplayNameFromEmail(session?.email);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ExamAnswerValue>>({});
  const [tabSwitches, setTabSwitches] = useState(0);
  const [fullscreenExits, setFullscreenExits] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; warningCount: number } | null>(null);
  const [showTimeoutPrompt, setShowTimeoutPrompt] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const submittedRef = useRef(false);
  const showBehaviorWarning = false;

  const questions = examQuery.data?.questions ?? [];
  const warningCount = tabSwitches + fullscreenExits;
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const hasInvalidExamState = hydrated && !examQuery.isLoading && (!examQuery.data || questions.length === 0);

  const submitExam = useCallback(async () => {
    if (submittedRef.current) return;
    if (!examQuery.data || !session) return;

    submittedRef.current = true;

    try {
      const submission = await submitMutation.mutateAsync({
        examId: examQuery.data.id,
        candidateEmail: session.email,
        answers,
        tabSwitches,
        fullscreenExits,
      });
      setResult(submission);

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined);
      }
    } catch {
      submittedRef.current = false;
    }
  }, [answers, examQuery.data, fullscreenExits, session, submitMutation, tabSwitches]);

  const handleTimeout = useCallback(async () => {
    setShowTimeoutPrompt(true);
    await submitExam();
  }, [submitExam]);

  const timer = useExamTimer({
    durationMinutes: examQuery.data?.duration ?? 1,
    startedAt: examQuery.data ? startedAt : null,
    onTimeout: handleTimeout,
  });

  useBehaviorTracking({
    enabled: Boolean(examQuery.data) && !result,
    onTabSwitch: () => setTabSwitches((prev) => prev + 1),
    onFullscreenExit: () => setFullscreenExits((prev) => prev + 1),
  });

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    handleFullscreenChange();
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!examQuery.data || result || showTimeoutPrompt) return;

    const currentUrl = window.location.href;
    window.history.pushState({ examLocked: true }, "", currentUrl);

    const handlePopState = () => {
      // Prevent leaving the active exam using browser back navigation.
      window.history.pushState({ examLocked: true }, "", currentUrl);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [examQuery.data, result, showTimeoutPrompt]);

  useEffect(() => {
    if (!hasInvalidExamState) return;

    router.replace("/candidate/dashboard");
  }, [hasInvalidExamState, router]);

  const handleSaveAndContinue = async () => {
    if (isLastQuestion) {
      await submitExam();
      return;
    }

    setCurrentQuestionIndex((prev) => Math.min(prev + 1, questions.length - 1));
  };

  const handleSkipQuestion = async () => {
    if (isLastQuestion) {
      await submitExam();
      return;
    }

    setCurrentQuestionIndex((prev) => Math.min(prev + 1, questions.length - 1));
  };

  const handleQuitExam = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore fullscreen exit errors on quit.
      }
    }

    router.replace("/candidate/dashboard");
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      await document.documentElement.requestFullscreen();
    } catch {
      // Ignore when fullscreen permission is denied.
    }
  };

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  if (!hydrated || !session) {
    return null;
  }

  if (examQuery.isLoading) {
    return null;
  }

  if (hasInvalidExamState) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6FAFF]">
      <CandidateTopbar
        title="Hire Craft"
        titleClassName="align-middle text-[24px] font-semibold leading-[130%] tracking-[0px]"
        rightSlot={
          <CandidateUserMenu
            displayName={displayName}
            referenceLabel="Ref.ID: 12341341"
            avatarVariant="circle"
            onLogout={handleLogout}
          />
        }
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 md:px-8">
        <div className={"mx-auto w-full " + (result ? "max-w-[1240px]" : "max-w-[960px]")}>
          {result && !showTimeoutPrompt ? (
            <ExamStatusCard
              iconSrc="/images/elements/fi_15659968.png"
              iconAlt="Test completed"
              title="Test Completed"
              message={
                "Congratulations! " +
                displayName +
                ", You have completed your " +
                (examQuery.data?.title ?? "exam") +
                " exam. Thank you for participating."
              }
              action={<BackToDashboardButton />}
              cardClassName="border-[#DCE7F3] py-14"
              contentClassName="max-w-[980px]"
            />
          ) : (
            <>
              <div className="mb-5 rounded-2xl border border-[#D5E1EE] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p
                    className="text-[20px] font-medium leading-[100%] tracking-[0px] text-[#2D445B]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Question ({currentQuestionIndex + 1 + "/" + questions.length})
                  </p>
                  <div
                    className="inline-flex min-h-[56px] min-w-[240px] items-center justify-center rounded-xl bg-[#EDF4FB] px-5 text-center text-[20px] font-semibold leading-[100%] tracking-[0px] text-[#2D445B]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    {secondsToClock(timer.secondsLeft) + " left"}
                  </div>
                </div>
              </div>

              {showBehaviorWarning ? (
                <div className="mb-5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3">
                  <div className="inline-flex items-center gap-2 text-[14px] text-[#92400E]">
                    <TriangleAlert className="h-4 w-4" />
                    <span>
                      Behavioral tracking active. Warnings: {warningCount} (Tab switches: {tabSwitches}, Fullscreen exits: {fullscreenExits})
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="rounded-2xl border border-[#D5E1EE] bg-white p-6">
                <ExamQuestionView
                  question={currentQuestion}
                  questionNumber={currentQuestionIndex + 1}
                  answer={answers[currentQuestion.id]}
                  onAnswer={(value) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: value,
                    }))
                  }
                />

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleQuitExam}
                      className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border border-[#BFCBDC] bg-white px-6 text-[16px] font-semibold leading-[150%] tracking-[0px] align-middle text-[#4A5E74]"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                    
                      Quit Exam
                    </button>

                    <button
                      type="button"
                      onClick={handleSkipQuestion}
                      className="inline-flex h-[52px] items-center justify-center rounded-xl border border-[#D5E1EE] bg-[#F7FAFF] px-6 text-[16px] font-semibold leading-[150%] tracking-[0px] align-middle text-[#2D445B]"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Skip this Question
                    </button>
                  </div>

                  <SaveContinueButton
                    onClick={handleSaveAndContinue}
                    disabled={submitMutation.isPending}
                    className="h-[52px] px-8 align-middle"
                    label={
                      isLastQuestion
                        ? submitMutation.isPending
                          ? "Submitting..."
                          : "Submit"
                        : "Save & Continue"
                    }
                  />
                </div>
              </div>

              <div className="fixed bottom-24 right-4 z-20 flex flex-wrap items-center justify-end gap-2 md:bottom-24 md:right-8">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                  title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                  className="inline-flex h-11 w-11 mb-6 items-center justify-center rounded-full border border-[#D5E1EE] bg-white text-[#2D445B] shadow-sm"
                >
                  {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {showTimeoutPrompt ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-4">
          <ExamStatusCard
            iconSrc="/images/elements/Group.png"
            iconAlt="Timeout"
            title="Timeout!"
            message={"Dear " + displayName + ", Your exam time has been finished. Thank you for participating."}
            action={<BackToDashboardButton />}
            cardClassName="w-full max-w-[791px] border-[#D5E1EE]"
          />
        </div>
      ) : null}

      <CandidateFooter />
    </div>
  );
}
