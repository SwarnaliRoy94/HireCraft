"use client";

import { BackToDashboardButton } from "@/components/exam/back-to-dashboard-button";
import { SaveContinueButton } from "@/components/ui/save-continue-button";
import { useCreateExamMutation } from "@/lib/api/hooks";
import { examQuestionTypeOptions } from "@/lib/constants";
import { QuestionType } from "@/types/exam";
import {
  Bold,
  Check,
  ChevronDown,
  Clock3,
  Italic,
  List,
  Pencil,
  Plus,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type Step = 1 | 2 | 3;

interface BasicInfoForm {
  title: string;
  totalCandidates: string;
  totalSlots: string;
  questionSets: string;
  questionType: string;
  startTime: string;
  endTime: string;
}

interface BasicInfoErrors {
  title?: string;
  totalCandidates?: string;
  totalSlots?: string;
  questionSets?: string;
  questionType?: string;
  startTime?: string;
  endTime?: string;
}

interface QuestionOptionDraft {
  id: string;
  label: string;
  isCorrect: boolean;
}

interface ManualQuestion {
  id: string;
  title: string;
  score: number;
  type: QuestionType;
  options: QuestionOptionDraft[];
  textAnswer: string;
}

interface QuestionDraft {
  title: string;
  score: string;
  type: QuestionType;
  options: QuestionOptionDraft[];
  textAnswer: string;
}

const QUESTION_TYPE_OPTIONS = examQuestionTypeOptions;
const QUESTION_BUILDER_TYPES: Array<{ label: string; value: QuestionType }> = [
  { label: "Checkbox", value: "checkbox" },
  { label: "Radio", value: "radio" },
  { label: "Text", value: "text" },
];
const MIN_CHOICE_OPTIONS = 2;
const MIN_TEXT_OPTIONS = 3;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function plainTextToRichHtml(value: string) {
  return escapeHtml(value).replaceAll("\n", "<br>");
}

function toEditorValue(value: string) {
  if (!value) return "";
  return /<[^>]+>/.test(value) ? value : plainTextToRichHtml(value);
}

function richTextToPlainText(value: string) {
  if (!value) return "";
  const withLineBreaks = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<li>/gi, "• ");
  const withoutTags = withLineBreaks.replace(/<[^>]+>/g, "");
  const decoded = withoutTags
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'");
  return decoded
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

function isRichTextEmpty(value: string) {
  return richTextToPlainText(value).length === 0;
}

function durationInMinutes(startTime: string, endTime: string) {
  if (!startTime || !endTime) return "";

  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return "";
  }

  return String(end - start);
}

function optionLetter(index: number) {
  return String.fromCharCode(65 + index);
}

function createChoiceOptions() {
  return Array.from({ length: 4 }, (_, index) => ({
    id: "option-" + Date.now() + "-" + index,
    label: "",
    isCorrect: false,
  }));
}

function createTextOptions(labels: string[] = []) {
  const optionCount = Math.max(MIN_TEXT_OPTIONS, labels.length);
  return Array.from({ length: optionCount }, (_, index) => ({
    id: "option-" + Date.now() + "-" + index,
    label: toEditorValue(labels[index] ?? ""),
    isCorrect: false,
  }));
}

function normalizeTextOptions(options: QuestionOptionDraft[]) {
  const normalized = options.map((option, index) => ({
    id: option.id || "option-" + Date.now() + "-" + index,
    label: toEditorValue(option.label),
    isCorrect: Boolean(option.isCorrect),
  }));

  while (normalized.length < MIN_TEXT_OPTIONS) {
    normalized.push({
      id: "option-" + Date.now() + "-" + normalized.length,
      label: "",
      isCorrect: false,
    });
  }

  return normalized;
}

function createEmptyQuestionDraft(type: QuestionType): QuestionDraft {
  return {
    title: "",
    score: "1",
    type,
    options: type === "text" ? createTextOptions() : createChoiceOptions(),
    textAnswer: "",
  };
}

function RichTextEditor({
  value,
  onChange,
  placeholder,
  minHeight,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  minHeight: number;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (editor.innerHTML !== value) {
      editor.innerHTML = value;
    }
  }, [value]);

  const syncValueFromEditor = () => {
    onChange(editorRef.current?.innerHTML ?? "");
  };

  const runCommand = (command: string, commandValue?: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    document.execCommand(command, false, commandValue);
    syncValueFromEditor();
  };

  return (
    <div className="rounded-xl border border-[#D5E1EE]">
      <div className="flex items-center gap-4 border-b border-[#D5E1EE] bg-[#F7FAFF] px-3 py-2 text-[#4C6685]">
        <div className="inline-flex items-center gap-3">
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand("undo")}
            className="inline-flex text-[#4C6685]"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand("redo")}
            className="inline-flex text-[#4C6685]"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("formatBlock", "p")}
          className="inline-flex items-center gap-1 text-[14px] text-[#2D445B]"
        >
          <span>Normal text</span>
          <ChevronDown className="h-3 w-3" />
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("insertUnorderedList")}
          className="inline-flex items-center gap-1 text-[#4C6685]"
        >
          <List className="h-4 w-4" />
          <ChevronDown className="h-3 w-3" />
        </button>
        <div className="inline-flex items-center gap-3">
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand("bold")}
            className="inline-flex text-[#2D445B]"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand("italic")}
            className="inline-flex text-[#2D445B]"
          >
            <Italic className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative">
        {isRichTextEmpty(value) && !isFocused ? (
          <span className="pointer-events-none absolute left-3 top-3 text-[14px] text-[#8A9DB2]">
            {placeholder}
          </span>
        ) : null}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncValueFromEditor}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="rounded-b-xl px-3 py-3 text-[14px] text-[#2D445B] outline-none"
          style={{ minHeight, whiteSpace: "pre-wrap" }}
        />
      </div>
    </div>
  );
}

function StepBadge({
  step,
  currentStep,
  label,
}: {
  step: 1 | 2;
  currentStep: Step;
  label: string;
}) {
  const done = currentStep === 3;
  const active = step === 1 && currentStep !== 3;
  const isPrimaryLabel = step === 1;

  return (
    <div className="inline-flex items-center gap-2">
      {done ? (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#4F637C] text-white">
          <Check className="h-4 w-4" />
        </span>
      ) : active ? (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#4F637C] text-[12px] font-semibold text-white">
          {step}
        </span>
      ) : (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#D5E1EE] text-[12px] font-semibold text-[#C9D5E3]">
          {step}
        </span>
      )}
      <span
        className={
          "text-[14px] leading-[150%] tracking-[0px] " +
          (done
            ? "font-medium text-[#2D445B]"
            : isPrimaryLabel
              ? "font-medium text-[#4F637C]"
              : "font-normal text-[#72879D]")
        }
        style={{ fontFamily: "var(--font-inter)" }}
      >
        {label}
      </span>
    </div>
  );
}

export function ManageOnlineTestFlow() {
  const router = useRouter();
  const createExamMutation = useCreateExamMutation();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<BasicInfoForm>({
    title: "",
    totalCandidates: "",
    totalSlots: "",
    questionSets: "",
    questionType: "",
    startTime: "",
    endTime: "",
  });
  const [errors, setErrors] = useState<BasicInfoErrors>({});

  const [questions, setQuestions] = useState<ManualQuestion[]>([]);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionDraft, setQuestionDraft] = useState<QuestionDraft>(createEmptyQuestionDraft("radio"));
  const [questionError, setQuestionError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const duration = useMemo(
    () => durationInMinutes(form.startTime, form.endTime),
    [form.startTime, form.endTime],
  );
  const questionBuilderTypes = useMemo<Array<{ label: string; value: QuestionType }>>(() => {
    if (!form.questionType || form.questionType === "mixed") {
      return QUESTION_BUILDER_TYPES;
    }

    return QUESTION_BUILDER_TYPES.filter((option) => option.value === form.questionType);
  }, [form.questionType]);

  const currentQuestionOrder = useMemo(() => {
    if (!editingQuestionId) return questions.length + 1;
    const foundIndex = questions.findIndex((item) => item.id === editingQuestionId);
    return foundIndex >= 0 ? foundIndex + 1 : questions.length + 1;
  }, [editingQuestionId, questions]);

  const setField = (field: keyof BasicInfoForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const setCountField = (
    field: "totalCandidates" | "totalSlots" | "questionSets",
    value: string,
  ) => {
    // Keep only digits so negative signs/decimals never enter state.
    const normalized = value.replace(/\D+/g, "");
    setField(field, normalized);
  };

  const validateStepOne = () => {
    const nextErrors: BasicInfoErrors = {};
    const totalCandidates = Number(form.totalCandidates);
    const totalSlots = Number(form.totalSlots);
    const questionSets = Number(form.questionSets);

    if (!form.title.trim()) nextErrors.title = "Online test title is required";
    if (!form.totalCandidates.trim()) nextErrors.totalCandidates = "Total candidates is required";
    if (!form.totalSlots.trim()) nextErrors.totalSlots = "Total slots is required";
    if (!form.questionSets.trim()) nextErrors.questionSets = "Total question set is required";
    if (!form.questionType.trim()) nextErrors.questionType = "Question type is required";
    if (!form.startTime.trim()) nextErrors.startTime = "Start time is required";
    if (!form.endTime.trim()) nextErrors.endTime = "End time is required";
    if (form.startTime && form.endTime && !duration) {
      nextErrors.endTime = "End time must be greater than start time";
    }
    if (form.totalCandidates.trim() && (!Number.isInteger(totalCandidates) || totalCandidates < 1)) {
      nextErrors.totalCandidates = "Total candidates must be a whole number greater than 0";
    }
    if (form.totalSlots.trim() && (!Number.isInteger(totalSlots) || totalSlots < 1)) {
      nextErrors.totalSlots = "Total slots must be a whole number greater than 0";
    }
    if (form.questionSets.trim() && (!Number.isInteger(questionSets) || questionSets < 1)) {
      nextErrors.questionSets = "Total question set must be a whole number greater than 0";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveFromStepOne = () => {
    if (!validateStepOne()) return;
    setStep(2);
  };

  const formatNumber = (value: string) => {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return value || "-";
    return numericValue.toLocaleString();
  };

  const openAddQuestionModal = () => {
    const defaultType = questionBuilderTypes[0]?.value ?? "radio";
    setEditingQuestionId(null);
    setQuestionDraft(createEmptyQuestionDraft(defaultType));
    setQuestionError("");
    setIsQuestionModalOpen(true);
  };

  const closeQuestionModal = () => {
    setIsQuestionModalOpen(false);
    setEditingQuestionId(null);
    setQuestionError("");
  };

  const openEditQuestionModal = (questionId: string) => {
    const target = questions.find((item) => item.id === questionId);
    if (!target) return;
    const fallbackTextAnswer = target.textAnswer.trim();
    const textOptionLabels =
      target.options.length > 0
        ? target.options.map((option) => option.label)
        : fallbackTextAnswer
          ? [fallbackTextAnswer]
          : [];

    setEditingQuestionId(questionId);
    setQuestionDraft({
      title: target.title,
      score: String(target.score),
      type: target.type,
      options:
        target.type === "text"
          ? target.options.length > 0
            ? normalizeTextOptions(target.options)
            : createTextOptions(textOptionLabels)
          : target.options.length > 0
            ? target.options.map((option) => ({ ...option, label: toEditorValue(option.label) }))
            : createChoiceOptions(),
      textAnswer: target.textAnswer,
    });
    setQuestionError("");
    setIsQuestionModalOpen(true);
  };

  const updateQuestionType = (type: QuestionType) => {
    if (!questionBuilderTypes.some((option) => option.value === type)) {
      return;
    }

    setQuestionDraft((prev) => ({
      ...prev,
      type,
      options:
        type === "text"
          ? createTextOptions(prev.type === "text" ? prev.options.map((option) => option.label) : [])
          : prev.type === "text"
            ? createChoiceOptions()
            : prev.options,
      textAnswer: type === "text" ? prev.textAnswer : "",
    }));
    setQuestionError("");
  };

  const updateOptionText = (optionId: string, value: string) => {
    setQuestionDraft((prev) => ({
      ...prev,
      options: prev.options.map((option) => (option.id === optionId ? { ...option, label: value } : option)),
    }));
    setQuestionError("");
  };

  const toggleCorrectOption = (optionId: string) => {
    setQuestionDraft((prev) => {
      if (prev.type === "radio" || prev.type === "text") {
        return {
          ...prev,
          options: prev.options.map((option) => ({
            ...option,
            isCorrect: option.id === optionId,
          })),
        };
      }

      return {
        ...prev,
        options: prev.options.map((option) =>
          option.id === optionId ? { ...option, isCorrect: !option.isCorrect } : option,
        ),
      };
    });
    setQuestionError("");
  };

  const addAnotherOption = () => {
    setQuestionDraft((prev) => ({
      ...prev,
      options: [
        ...prev.options,
        {
          id: "option-" + Date.now() + "-" + prev.options.length,
          label: "",
          isCorrect: false,
        },
      ],
    }));
  };

  const removeOption = (optionId: string) => {
    const minimumOptions = questionDraft.type === "text" ? MIN_TEXT_OPTIONS : MIN_CHOICE_OPTIONS;
    if (questionDraft.options.length <= minimumOptions) return;

    setQuestionDraft((prev) => ({
      ...prev,
      options: prev.options.filter((option) => option.id !== optionId),
    }));
  };

  const validateQuestionDraft = () => {
    if (!richTextToPlainText(questionDraft.title)) {
      return "Question title is required.";
    }

    const score = Number(questionDraft.score);
    if (!Number.isInteger(score) || score < 1) {
      return "Score must be at least 1.";
    }

    if (questionDraft.type === "text") {
      if (questionDraft.options.length < MIN_TEXT_OPTIONS) {
        return "At least three options are required for text questions.";
      }
      if (questionDraft.options.some((option) => !richTextToPlainText(option.label))) {
        return "Every text option needs content.";
      }
      const correctCount = questionDraft.options.filter((option) => option.isCorrect).length;
      if (correctCount !== 1) {
        return "Text question needs exactly one correct answer.";
      }
      return "";
    }

    if (questionDraft.options.length < MIN_CHOICE_OPTIONS) {
      return "At least two options are required.";
    }

    if (questionDraft.options.some((option) => !richTextToPlainText(option.label))) {
      return "Every option needs content.";
    }

    const correctCount = questionDraft.options.filter((option) => option.isCorrect).length;
    if (questionDraft.type === "radio" && correctCount !== 1) {
      return "Radio question needs exactly one correct answer.";
    }
    if (questionDraft.type === "checkbox" && correctCount < 1) {
      return "Checkbox question needs at least one correct answer.";
    }

    return "";
  };

  const persistQuestion = (closeAfterSave: boolean) => {
    const validationMessage = validateQuestionDraft();
    if (validationMessage) {
      setQuestionError(validationMessage);
      return;
    }

    const payload: ManualQuestion = {
      id: editingQuestionId ?? "manual-q-" + Date.now(),
      title: richTextToPlainText(questionDraft.title),
      score: Number(questionDraft.score),
      type: questionDraft.type,
      options: questionDraft.options.map((option) => ({
        ...option,
        label: richTextToPlainText(option.label),
      })),
      textAnswer:
        questionDraft.type === "text"
          ? richTextToPlainText(
              questionDraft.options.find((option) => option.isCorrect)?.label ?? "",
            )
          : richTextToPlainText(questionDraft.textAnswer),
    };

    setQuestions((prev) => {
      if (!editingQuestionId) return [...prev, payload];
      return prev.map((item) => (item.id === editingQuestionId ? payload : item));
    });

    setQuestionError("");

    if (closeAfterSave) {
      closeQuestionModal();
      return;
    }

    setEditingQuestionId(null);
    setQuestionDraft(createEmptyQuestionDraft(questionDraft.type));
  };

  const removeQuestion = (questionId: string) => {
    setQuestions((prev) => prev.filter((item) => item.id !== questionId));
  };

  const removeQuestionFromModal = () => {
    if (!editingQuestionId) return;
    removeQuestion(editingQuestionId);
    closeQuestionModal();
  };

  const createExamAndGoDashboard = async () => {
    if (!validateStepOne()) {
      setStep(1);
      return;
    }

    if (questions.length === 0) {
      setSubmitError("Add at least one question before going back to dashboard.");
      return;
    }

    const numericDuration = Number(duration);
    if (!Number.isFinite(numericDuration) || numericDuration < 1) {
      setSubmitError("Duration is invalid. Please check start and end times.");
      setStep(1);
      return;
    }

    setSubmitError("");

    try {
      await createExamMutation.mutateAsync({
        title: form.title.trim(),
        totalCandidates: Number(form.totalCandidates),
        totalSlots: Number(form.totalSlots),
        questionSets: Number(form.questionSets),
        questionType: form.questionType as "radio" | "checkbox" | "text" | "mixed",
        startTime: form.startTime,
        endTime: form.endTime,
        duration: numericDuration,
        negativeMarking: true,
        questions: questions.map((question) => ({
          id: question.id,
          title: question.title,
          type: question.type,
          options: question.options.map((option) => ({
            id: option.id,
            label: option.label,
          })),
        })),
      });

      router.replace("/employer/dashboard");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to create test.");
    }
  };

  const handleBackToDashboard = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (step !== 3) return;
    event.preventDefault();
    if (createExamMutation.isPending) return;
    await createExamAndGoDashboard();
  };

  return (
    <div className="space-y-6">
      <section className="mx-auto h-[140px] w-full max-w-[1280px] rounded-[16px] border border-[#D5E1EE] bg-white p-6">
        <div className="flex h-full flex-col justify-between gap-[10px]">
          <h2
            className="text-[20px] font-semibold leading-[140%] tracking-[0px] text-[#2D445B]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Manage Online Test
          </h2>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <StepBadge step={1} currentStep={step} label="Basic Info" />
              <span className="h-[1px] w-[88px] bg-[#5A728F]" />
              <StepBadge step={2} currentStep={step} label={step === 3 ? "Questions Sets" : "Questions"} />
            </div>

            <BackToDashboardButton
              href="/employer/dashboard"
              onClick={handleBackToDashboard}
              className={
                "h-[48px] px-7 text-[16px] font-semibold " +
                (step === 3 && createExamMutation.isPending ? "pointer-events-none opacity-60" : "")
              }
              label={step === 3 && createExamMutation.isPending ? "Creating..." : "Back to Dashboard"}
            />
          </div>
        </div>
      </section>

      {step === 1 ? (
        <>
          <section className="mx-auto w-full max-w-[980px] rounded-2xl border border-[#D5E1EE] bg-white p-6 md:p-8">
            <h3
              className="text-[32px] font-semibold leading-[130%] tracking-[0px] text-[#2D445B]"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Basic Information
            </h3>

            <div className="mt-5 space-y-5" style={{ fontFamily: "var(--font-inter)" }}>
              <label className="block">
                <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                  Online Test Title <span className="text-[#EF4444]">*</span>
                </span>
                <input
                  value={form.title}
                  onChange={(event) => setField("title", event.target.value)}
                  placeholder="Enter online test title"
                  className="h-12 w-full rounded-xl border border-[#D5E1EE] px-3 text-[14px] text-[#2D445B] outline-none placeholder:text-[#8A9DB2]"
                />
                {errors.title ? <p className="mt-1 text-xs text-rose-600">{errors.title}</p> : null}
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                    Total Candidates <span className="text-[#EF4444]">*</span>
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={form.totalCandidates}
                    onChange={(event) => setCountField("totalCandidates", event.target.value)}
                    placeholder="Enter total candidates"
                    className="h-12 w-full rounded-xl border border-[#D5E1EE] px-3 text-[14px] text-[#2D445B] outline-none placeholder:text-[#8A9DB2]"
                  />
                  {errors.totalCandidates ? <p className="mt-1 text-xs text-rose-600">{errors.totalCandidates}</p> : null}
                </label>

                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                    Total Slots <span className="text-[#EF4444]">*</span>
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={form.totalSlots}
                    onChange={(event) => setCountField("totalSlots", event.target.value)}
                    placeholder="Enter total slots"
                    className="h-12 w-full rounded-xl border border-[#D5E1EE] px-3 text-[14px] text-[#2D445B] outline-none placeholder:text-[#8A9DB2]"
                  />
                  {errors.totalSlots ? <p className="mt-1 text-xs text-rose-600">{errors.totalSlots}</p> : null}
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                    Total Question Set <span className="text-[#EF4444]">*</span>
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={form.questionSets}
                    onChange={(event) => setCountField("questionSets", event.target.value)}
                    placeholder="Enter total question set"
                    className="h-12 w-full rounded-xl border border-[#D5E1EE] px-3 text-[14px] text-[#2D445B] outline-none placeholder:text-[#8A9DB2]"
                  />
                  {errors.questionSets ? <p className="mt-1 text-xs text-rose-600">{errors.questionSets}</p> : null}
                </label>

                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                    Question Type <span className="text-[#EF4444]">*</span>
                  </span>
                  <div className="relative">
                    <select
                      value={form.questionType}
                      onChange={(event) => setField("questionType", event.target.value)}
                      className="h-12 w-full appearance-none rounded-xl border border-[#D5E1EE] px-3 pr-8 text-[14px] text-[#2D445B] outline-none"
                    >
                      <option value="" disabled>
                        Select question type
                      </option>
                      {QUESTION_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9DB2]" />
                  </div>
                  {errors.questionType ? <p className="mt-1 text-xs text-rose-600">{errors.questionType}</p> : null}
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-[1fr_1fr_220px]">
                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                    Start Time <span className="text-[#EF4444]">*</span>
                  </span>
                  <div className="relative">
                    <input
                      type="time"
                      value={form.startTime}
                      onChange={(event) => setField("startTime", event.target.value)}
                      className="h-12 w-full rounded-xl border border-[#D5E1EE] px-3 pr-9 text-[14px] text-[#2D445B] outline-none"
                    />
                    <Clock3 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9DB2]" />
                  </div>
                  {errors.startTime ? <p className="mt-1 text-xs text-rose-600">{errors.startTime}</p> : null}
                </label>

                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">
                    End Time <span className="text-[#EF4444]">*</span>
                  </span>
                  <div className="relative">
                    <input
                      type="time"
                      value={form.endTime}
                      onChange={(event) => setField("endTime", event.target.value)}
                      className="h-12 w-full rounded-xl border border-[#D5E1EE] px-3 pr-9 text-[14px] text-[#2D445B] outline-none"
                    />
                    <Clock3 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9DB2]" />
                  </div>
                  {errors.endTime ? <p className="mt-1 text-xs text-rose-600">{errors.endTime}</p> : null}
                </label>

                <label className="block">
                  <span className="mb-2 block text-[14px] font-medium leading-[150%] text-[#2D445B]">Duration</span>
                  <input
                    value={duration ? duration + " min" : ""}
                    readOnly
                    placeholder="Duration Time"
                    className="h-12 w-full rounded-xl border border-[#D5E1EE] bg-[#F7FAFF] px-3 text-[14px] text-[#72879D] outline-none placeholder:text-[#C2D2E5]"
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-[980px] rounded-2xl border border-[#D5E1EE] bg-white p-6">
            <div className="flex items-center justify-between">
              <BackToDashboardButton href="/employer/dashboard" label="Cancel" className="h-[48px] min-w-[160px] px-6" />
              <SaveContinueButton onClick={handleSaveFromStepOne} className="h-[48px] min-w-[180px] px-6" />
            </div>
          </section>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <section className="mx-auto w-full max-w-[980px] rounded-2xl border border-[#D5E1EE] bg-white p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h3
                className="text-[32px] font-semibold leading-[130%] tracking-[0px] text-[#2D445B]"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                Basic Information
              </h3>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 text-[16px] font-medium leading-[150%] tracking-[0px] text-[#4F637C]"
                style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
              >
                <Pencil className="h-4 w-4" />
                Edit
              </button>
            </div>

            <div className="mt-6 space-y-5" style={{ fontFamily: "var(--font-inter)" }}>
              <div>
                <p className="text-[14px] font-normal leading-[150%] text-[#72879D]">Online Test Title</p>
                <p className="mt-1 text-[20px] font-semibold leading-[140%] text-[#2D445B]">{form.title || "-"}</p>
              </div>

              <div className="grid gap-5 md:grid-cols-4">
                <div>
                  <p className="text-[14px] font-normal leading-[150%] text-[#72879D]">Total Candidates</p>
                  <p className="mt-1 text-[20px] font-semibold leading-[140%] text-[#2D445B]">{formatNumber(form.totalCandidates)}</p>
                </div>
                <div>
                  <p className="text-[14px] font-normal leading-[150%] text-[#72879D]">Total Slots</p>
                  <p className="mt-1 text-[20px] font-semibold leading-[140%] text-[#2D445B]">{formatNumber(form.totalSlots)}</p>
                </div>
                <div>
                  <p className="text-[14px] font-normal leading-[150%] text-[#72879D]">Total Question Set</p>
                  <p className="mt-1 text-[20px] font-semibold leading-[140%] text-[#2D445B]">{formatNumber(form.questionSets)}</p>
                </div>
                <div>
                  <p className="text-[14px] font-normal leading-[150%] text-[#72879D]">Duration Per Slots (Minutes)</p>
                  <p className="mt-1 text-[20px] font-semibold leading-[140%] text-[#2D445B]">{duration || "-"}</p>
                </div>
              </div>

              <div>
                <p className="text-[14px] font-normal leading-[150%] text-[#72879D]">Question Type</p>
                <p className="mt-1 text-[20px] font-semibold leading-[140%] text-[#2D445B]">
                  {QUESTION_TYPE_OPTIONS.find((option) => option.value === form.questionType)?.label || "-"}
                </p>
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-[980px] rounded-2xl border border-[#D5E1EE] bg-white p-6">
            <div className="flex items-center justify-between">
              <BackToDashboardButton href="/employer/dashboard" label="Cancel" className="h-[48px] min-w-[160px] px-6" />
              <SaveContinueButton onClick={() => setStep(3)} className="h-[48px] min-w-[180px] px-6" />
            </div>
          </section>
        </>
      ) : null}

      {step === 3 ? (
        <section className="mx-auto w-full max-w-[980px]">
          {questions.length > 0 ? (
            <div className="mb-6 space-y-4">
              {questions.map((question, index) => (
                <div key={question.id} className="rounded-xl border border-[#D5E1EE] bg-white p-4">
                  <div className="flex items-center justify-between">
                    <p
                      className="text-[16px] font-semibold leading-[150%] tracking-[0px] text-[#2D445B]"
                      style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                    >
                      Question {index + 1}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#F7FAFF] px-2 py-1 text-[12px] text-[#72879D]" style={{ fontFamily: "var(--font-inter)" }}>
                        {question.type === "radio"
                          ? "MCQ"
                          : QUESTION_BUILDER_TYPES.find((item) => item.value === question.type)?.label || question.type}
                      </span>
                      <span className="rounded-md bg-[#F7FAFF] px-2 py-1 text-[12px] text-[#72879D]" style={{ fontFamily: "var(--font-inter)" }}>
                        {question.score} pt
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-[#D5E1EE]" />

                  <p
                    className="mt-5 text-[20px] font-medium leading-[100%] tracking-[0px] text-[#2D445B]"
                    style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                  >
                    {question.title}
                  </p>

                  <div className="mt-5 border-b border-[#D5E1EE] py-5">
                    {question.type === "text" ? (
                      <div className="space-y-8">
                        {(question.options.length > 0
                          ? question.options
                          : question.textAnswer
                            ? [{ id: question.id + "-legacy", label: question.textAnswer, isCorrect: false }]
                            : []
                        ).map((option, optionIndex) => (
                          <div
                            key={option.id}
                            className={
                              "flex items-center justify-between rounded-lg px-3 py-2 text-[16px] font-normal leading-[100%] tracking-[0px] text-[#2D445B] " +
                              (option.isCorrect ? "bg-[#F6FAFF]" : "bg-[#F7FAFF]")
                            }
                            style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                          >
                            <span>{optionLetter(optionIndex)}. {option.label}</span>
                            {option.isCorrect ? (
                              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#22C55E]">
                                <Check className="h-3 w-3 text-white" />
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-8">
                        {question.options.map((option, optionIndex) => (
                          <div
                            key={option.id}
                            className={
                              "flex items-center justify-between rounded-lg px-3 py-2 text-[16px] font-normal leading-[100%] tracking-[0px] text-[#2D445B] " +
                              (option.isCorrect ? "bg-[#F6FAFF]" : "bg-transparent")
                            }
                            style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                          >
                            <span>{optionLetter(optionIndex)}. {option.label}</span>
                            {option.isCorrect ? (
                              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#22C55E]">
                                <Check className="h-3 w-3 text-white" />
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => openEditQuestionModal(question.id)}
                      className="text-[16px] font-medium leading-[150%] tracking-[0px] text-[#4F637C]"
                      style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(question.id)}
                      className="text-right text-[16px] font-medium leading-[150%] tracking-[0px] text-[#EA5055]"
                      style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                    >
                      Remove From Exam
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <button
            type="button"
            onClick={openAddQuestionModal}
            disabled={createExamMutation.isPending}
            className="inline-flex h-[48px] w-full items-center justify-center rounded-xl bg-[linear-gradient(90deg,#4F637C_0%,#3F526A_100%)] text-[16px] font-semibold leading-[150%] tracking-[0px] text-white"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Add Question
          </button>

          {submitError ? (
            <p className="mt-3 text-[13px] text-rose-600" style={{ fontFamily: "var(--font-inter)" }}>
              {submitError}
            </p>
          ) : null}

          {createExamMutation.error ? (
            <p className="mt-3 text-[13px] text-rose-600" style={{ fontFamily: "var(--font-inter)" }}>
              {createExamMutation.error.message}
            </p>
          ) : null}
        </section>
      ) : null}

      {isQuestionModalOpen ? (
        <div className="visible-scrollbar fixed inset-0 z-50 flex items-start justify-center overflow-y-scroll bg-black/45 p-4 py-6 md:py-8">
          <div className="flex w-full max-w-[791px] max-h-[calc(100vh-64px)] flex-col rounded-2xl border border-[#D5E1EE] bg-white p-4 md:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#C2D2E5] text-[12px] text-[#72879D]">
                  {currentQuestionOrder}
                </span>
                <p
                  className="text-[16px] font-semibold leading-[150%] tracking-[0px] text-[#2D445B]"
                  style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                >
                  Question {currentQuestionOrder}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-2">
                  <span className="text-[14px] font-medium text-[#2D445B]" style={{ fontFamily: "var(--font-inter)" }}>
                    Score:
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={questionDraft.score}
                    onChange={(event) =>
                      setQuestionDraft((prev) => ({ ...prev, score: event.target.value }))
                    }
                    className="h-8 w-14 rounded-lg border border-[#D5E1EE] px-2 text-[14px] text-[#2D445B] outline-none"
                  />
                </div>

                <div className="relative">
                  <select
                    value={questionDraft.type}
                    onChange={(event) => updateQuestionType(event.target.value as QuestionType)}
                    className="h-8 min-w-[120px] appearance-none rounded-lg border border-[#D5E1EE] px-3 pr-8 text-[14px] text-[#2D445B] outline-none"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    {questionBuilderTypes.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9DB2]" />
                </div>

                <button
                  type="button"
                  onClick={removeQuestionFromModal}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E1EE] text-[#8A9DB2]"
                  disabled={!editingQuestionId}
                  title={editingQuestionId ? "Delete question" : "Close"}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="visible-scrollbar mt-4 flex-1 space-y-3 overflow-y-scroll pr-2">
              <RichTextEditor
                value={questionDraft.title}
                onChange={(value) => setQuestionDraft((prev) => ({ ...prev, title: value }))}
                placeholder="Write question title..."
                minHeight={160}
              />

              <>
                {questionDraft.options.map((option, index) => (
                  <div key={option.id} className="rounded-xl border border-[#D5E1EE] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#C2D2E5] text-[12px] text-[#72879D]">
                          {optionLetter(index)}
                        </span>
                        <label
                          className="inline-flex items-center gap-2 text-[14px] font-normal leading-[140%] tracking-[0px] text-[#2D445B]"
                          style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                        >
                          <input
                            type={questionDraft.type === "checkbox" ? "checkbox" : "radio"}
                            name="correct-option"
                            checked={option.isCorrect}
                            onChange={() => toggleCorrectOption(option.id)}
                          />
                          Set as correct answer
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeOption(option.id)}
                        className="text-[#8A9DB2]"
                        disabled={
                          questionDraft.options.length <=
                          (questionDraft.type === "text" ? MIN_TEXT_OPTIONS : MIN_CHOICE_OPTIONS)
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <RichTextEditor
                      value={option.label}
                      onChange={(value) => updateOptionText(option.id, value)}
                      placeholder={questionDraft.type === "text" ? "Write text option..." : "Write option..."}
                      minHeight={questionDraft.type === "text" ? 120 : 64}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addAnotherOption}
                  className="inline-flex items-center gap-2 text-center text-[14px] font-medium leading-[150%] tracking-[0px] text-[#2D445B]"
                  style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                >
                  <Plus className="h-4 w-4 text-[#4F637C]" />
                  Another options
                </button>
              </>
            </div>

            {questionError ? (
              <p className="mt-3 text-[13px] text-rose-600" style={{ fontFamily: "var(--font-inter)" }}>
                {questionError}
              </p>
            ) : null}

            <div className="mt-4 flex items-center justify-end gap-3 border-t border-[#D5E1EE] pt-4">
              <button
                type="button"
                onClick={() => persistQuestion(true)}
                className="inline-flex h-[40px] min-w-[140px] items-center justify-center rounded-xl border border-[#8FA1B5] px-4 align-middle text-[16px] font-semibold leading-[150%] tracking-[0px] text-[#4F637C]"
                style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => persistQuestion(false)}
                className="inline-flex h-[40px] min-w-[180px] items-center justify-center rounded-xl bg-[#4F637C] px-4 align-middle text-[16px] font-semibold leading-[150%] tracking-[0px] text-white"
                style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
              >
                Save & Add More
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
