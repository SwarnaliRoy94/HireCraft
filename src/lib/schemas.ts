import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  // Mock auth password rule for easier testing.
  password: z.string().min(4, "Password must be at least 4 characters"),
});

export const questionSchema = z.object({
  title: z.string().trim().min(5, "Question title must be at least 5 characters"),
  type: z.enum(["radio", "checkbox", "text"]),
  optionsText: z.string(),
});

export const createExamSchema = z
  .object({
    title: z.string().trim().min(3, "Title is required"),
    totalCandidates: z.number().int().min(1, "Must be at least 1"),
    totalSlots: z.number().int().min(1, "Must be at least 1"),
    questionSets: z.number().int().min(1, "Must be at least 1"),
    questionType: z.enum(["radio", "checkbox", "text", "mixed"]),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    duration: z.number().int().min(1, "Duration is required"),
    negativeMarking: z.boolean(),
  })
  .refine((value) => new Date(value.endTime).getTime() > new Date(value.startTime).getTime(), {
    path: ["endTime"],
    message: "End time must be after start time",
  });

export type LoginSchema = z.infer<typeof loginSchema>;
export type CreateExamSchema = z.infer<typeof createExamSchema>;
export type QuestionSchema = z.infer<typeof questionSchema>;
