"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TextArea } from "@/components/ui/textarea";
import { examDurationOptions, examQuestionTypeOptions, questionTypeOptions } from "@/lib/constants";
import { useCreateExamMutation } from "@/lib/api/hooks";
import {
  createExamSchema,
  questionSchema,
  type CreateExamSchema,
  type QuestionSchema,
} from "@/lib/schemas";
import { Exam, ExamQuestionType } from "@/types/exam";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

function toLocalDatetimeInput(date: Date) {
  const tzOffset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
}

function parseOptions(optionsText: string) {
  return optionsText
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((label, index) => ({ id: "option-" + index + "-" + Date.now(), label }));
}

export function CreateExamForm() {
  const router = useRouter();
  const createExamMutation = useCreateExamMutation();
  const [step, setStep] = useState<1 | 2>(1);
  const [questions, setQuestions] = useState<Exam["questions"]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionError, setQuestionError] = useState("");

  const now = useMemo(() => new Date(), []);
  const oneHourLater = useMemo(() => new Date(now.getTime() + 60 * 60 * 1000), [now]);

  const form = useForm<CreateExamSchema>({
    resolver: zodResolver(createExamSchema),
    defaultValues: {
      title: "",
      totalCandidates: 10,
      totalSlots: 1,
      questionSets: 1,
      questionType: "radio",
      startTime: toLocalDatetimeInput(now),
      endTime: toLocalDatetimeInput(oneHourLater),
      duration: 30,
      negativeMarking: true,
    },
  });

  const questionForm = useForm<QuestionSchema>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      title: "",
      type: "radio",
      optionsText: "",
    },
  });
  const selectedExamQuestionType =
    useWatch({ control: form.control, name: "questionType" }) ?? "radio";
  const allowedQuestionTypeOptions =
    selectedExamQuestionType === "mixed"
      ? questionTypeOptions
      : questionTypeOptions.filter((option) => option.value === selectedExamQuestionType);

  const openNewQuestionModal = () => {
    setEditingQuestionId(null);
    const defaultQuestionType: Exclude<ExamQuestionType, "mixed"> =
      selectedExamQuestionType === "mixed" ? "radio" : selectedExamQuestionType;
    questionForm.reset({ title: "", type: defaultQuestionType, optionsText: "" });
    setQuestionError("");
    setModalOpen(true);
  };

  const openEditQuestionModal = (questionId: string) => {
    const current = questions.find((item) => item.id === questionId);
    if (!current) return;

    setEditingQuestionId(questionId);
    questionForm.reset({
      title: current.title,
      type: current.type,
      optionsText: current.options.map((item) => item.label).join(", "),
    });
    setQuestionError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingQuestionId(null);
    setQuestionError("");
    questionForm.reset();
  };

  const saveQuestion = questionForm.handleSubmit((values) => {
    if (selectedExamQuestionType !== "mixed" && values.type !== selectedExamQuestionType) {
      setQuestionError("This test is configured for a single question type.");
      return;
    }

    const options = values.type === "text" ? [] : parseOptions(values.optionsText);

    if (values.type !== "text" && options.length < 2) {
      setQuestionError("Provide at least two options for radio/checkbox questions.");
      return;
    }

    if (editingQuestionId) {
      setQuestions((previous) =>
        previous.map((item) =>
          item.id === editingQuestionId
            ? {
                ...item,
                title: values.title,
                type: values.type,
                options,
              }
            : item,
        ),
      );
      closeModal();
      return;
    }

    setQuestions((previous) => [
      ...previous,
      {
        id: "question-" + Date.now(),
        title: values.title,
        type: values.type,
        options,
      },
    ]);
    closeModal();
  });

  const deleteQuestion = (questionId: string) => {
    setQuestions((previous) => previous.filter((item) => item.id !== questionId));
  };

  const nextStep = async () => {
    const valid = await form.trigger();
    if (valid) {
      setStep(2);
    }
  };

  const createExam = form.handleSubmit(async (values) => {
    if (questions.length === 0) {
      setQuestionError("Add at least one question before creating the test.");
      return;
    }

    setQuestionError("");

    await createExamMutation.mutateAsync({
      ...values,
      startTime: new Date(values.startTime).toISOString(),
      endTime: new Date(values.endTime).toISOString(),
      questions,
    });

    router.replace("/employer/dashboard");
  });

  return (
    <div className="space-y-6">
      <Card className="flex items-center justify-between bg-slate-900 text-white">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Multi-Step Form</p>
          <h2 className="mt-1 text-xl font-semibold">Create Online Test</h2>
        </div>
        <p className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">Step {step} / 2</p>
      </Card>

      {step === 1 ? (
        <Card>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={nextStep}>
            <Input label="Title" error={form.formState.errors.title?.message} {...form.register("title")} />
            <Input
              label="Total Candidates"
              type="number"
              min={1}
              step={1}
              error={form.formState.errors.totalCandidates?.message}
              {...form.register("totalCandidates", { valueAsNumber: true })}
            />
            <Input
              label="Total Slots"
              type="number"
              min={1}
              step={1}
              error={form.formState.errors.totalSlots?.message}
              {...form.register("totalSlots", { valueAsNumber: true })}
            />
            <Input
              label="Question Sets"
              type="number"
              min={1}
              step={1}
              error={form.formState.errors.questionSets?.message}
              {...form.register("questionSets", { valueAsNumber: true })}
            />
            <Select
              label="Question Type"
              error={form.formState.errors.questionType?.message}
              {...form.register("questionType")}
            >
              {examQuestionTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              label="Duration (minutes)"
              error={form.formState.errors.duration?.message}
              {...form.register("duration", { valueAsNumber: true })}
            >
              {examDurationOptions.map((duration) => (
                <option key={duration} value={duration}>
                  {duration}
                </option>
              ))}
            </Select>
            <Input
              label="Start Time"
              type="datetime-local"
              error={form.formState.errors.startTime?.message}
              {...form.register("startTime")}
            />
            <Input
              label="End Time"
              type="datetime-local"
              error={form.formState.errors.endTime?.message}
              {...form.register("endTime")}
            />

            <label className="md:col-span-2 inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" {...form.register("negativeMarking")} />
              Enable negative marking
            </label>

            <div className="md:col-span-2 flex justify-end">
              <Button type="submit">Continue to Question Sets</Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Step 2: Question Sets</h3>
              <p className="text-sm text-slate-600">Add, edit, or delete questions before publishing.</p>
            </div>
            <Button onClick={openNewQuestionModal}>
              <Plus className="mr-1 h-4 w-4" /> Add Question
            </Button>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
              No questions added yet.
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((question, index) => (
                <div key={question.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Question {index + 1}
                      </p>
                      <p
                        className="mt-1 text-[20px] font-medium leading-[100%] tracking-[0px] text-[#334155]"
                        style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                      >
                        {question.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">Type: {question.type}</p>
                      {question.options.length > 0 ? (
                        <p className="text-sm text-slate-600">
                          Options: {question.options.map((item) => item.label).join(", ")}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" onClick={() => openEditQuestionModal(question.id)}>
                        Edit
                      </Button>
                      <Button variant="danger" onClick={() => deleteQuestion(question.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {questionError ? <p className="mt-3 text-sm text-rose-600">{questionError}</p> : null}
          {createExamMutation.error ? (
            <p className="mt-3 text-sm text-rose-600">{createExamMutation.error.message}</p>
          ) : null}

          <div className="mt-6 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={createExam} disabled={createExamMutation.isPending}>
              {createExamMutation.isPending ? "Creating..." : "Create Online Test"}
            </Button>
          </div>
        </Card>
      )}

      {modalOpen ? (
        <div className="visible-scrollbar fixed inset-0 z-30 flex items-center justify-center overflow-y-scroll bg-slate-900/40 p-4">
          <Card className="visible-scrollbar w-full max-w-lg max-h-[calc(100vh-64px)] overflow-y-auto">
            <h4 className="text-lg font-semibold text-slate-900">
              {editingQuestionId ? "Edit Question" : "Add Question"}
            </h4>
            <form className="mt-4 space-y-4" onSubmit={saveQuestion}>
              <Input
                label="Question Title"
                error={questionForm.formState.errors.title?.message}
                {...questionForm.register("title")}
              />
              <Select
                label="Question Type"
                error={questionForm.formState.errors.type?.message}
                {...questionForm.register("type")}
              >
                {allowedQuestionTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <TextArea
                rows={4}
                label="Options (comma separated, for radio/checkbox)"
                error={questionForm.formState.errors.optionsText?.message}
                {...questionForm.register("optionsText")}
              />
              {questionError ? <p className="text-sm text-rose-600">{questionError}</p> : null}
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit">Save Question</Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
