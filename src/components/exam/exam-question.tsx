"use client";

import { ExamAnswerValue, ExamQuestion } from "@/types/exam";
import { Bold, ChevronDown, Italic, List, Redo2, Underline, Undo2 } from "lucide-react";

interface ExamQuestionProps {
  question: ExamQuestion;
  questionNumber: number;
  answer: ExamAnswerValue | undefined;
  onAnswer: (value: ExamAnswerValue) => void;
}

export function ExamQuestionView({ question, questionNumber, answer, onAnswer }: ExamQuestionProps) {
  return (
    <div className="space-y-4">
      <h3
        className="text-[20px] font-medium leading-[100%] tracking-[0px] text-[#2D445B]"
        style={{ fontFamily: "var(--font-inter)" }}
      >
        {"Q" + questionNumber + ". " + question.title}
      </h3>

      {question.type === "text" ? (
        <div className="overflow-hidden rounded-xl border border-[#DCE7F3] bg-white">
          <div className="flex h-12 items-center gap-4 border-b border-[#DCE7F3] bg-[#F7FAFF] px-4 text-[#4C6685]">
            <div className="inline-flex items-center gap-3">
              <Undo2 className="h-4 w-4" />
              <Redo2 className="h-4 w-4" />
            </div>
            <div className="inline-flex items-center gap-1 text-[14px] font-medium">
              <span>Normal text</span>
              <ChevronDown className="h-3 w-3" />
            </div>
            <div className="inline-flex items-center gap-3">
              <List className="h-4 w-4" />
              <Bold className="h-4 w-4" />
              <Italic className="h-4 w-4" />
              <Underline className="h-4 w-4" />
            </div>
          </div>
          <textarea
            value={typeof answer === "string" ? answer : ""}
            onChange={(event) => onAnswer(event.target.value)}
            className="h-52 w-full resize-none border-0 bg-white px-4 py-3 text-[16px] leading-[150%] text-[#2D445B] outline-none"
            placeholder="Type your answer here..."
            style={{ fontFamily: "var(--font-inter)" }}
          />
        </div>
      ) : (
        <div className="space-y-2">
          {question.options.map((option) => {
            const selected =
              question.type === "checkbox"
                ? Array.isArray(answer) && answer.includes(option.label)
                : answer === option.label;

            return (
              <label
                key={option.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#DCE7F3] bg-white px-4 py-4"
              >
                <input
                  type={question.type === "checkbox" ? "checkbox" : "radio"}
                  name={question.id}
                  checked={selected}
                  className="h-5 w-5 accent-[#4F637C]"
                  onChange={(event) => {
                    if (question.type === "checkbox") {
                      const previous = Array.isArray(answer) ? answer : [];

                      if (event.target.checked) {
                        onAnswer([...previous, option.label]);
                        return;
                      }

                      onAnswer(previous.filter((item) => item !== option.label));
                      return;
                    }

                    onAnswer(option.label);
                  }}
                />
                <span
                  className="text-[16px] font-normal leading-[100%] tracking-[0px] text-[#2D445B]"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  {option.label}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
