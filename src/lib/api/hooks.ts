"use client";

import { CreateExamSchema, LoginSchema } from "@/lib/schemas";
import {
  CandidateExamCard,
  CandidateSubmission,
  EmployerExamCard,
  Exam,
  SubmissionInput,
  SubmissionResult,
  UserSession,
} from "@/types/exam";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { apiClient } from "./client";

interface ApiError {
  message: string;
}

function errorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const axiosError = error as AxiosError<ApiError>;
    return axiosError.response?.data?.message ?? "Request failed";
  }

  return "Something went wrong";
}

export function useLoginMutation() {
  return useMutation<UserSession, Error, LoginSchema & { role?: "employer" | "candidate" }>({
    mutationFn: async (payload) => {
      try {
        const { data } = await apiClient.post<UserSession>("/auth/login", payload);
        return data;
      } catch (error) {
        throw new Error(errorMessage(error));
      }
    },
  });
}

export function useEmployerExamsQuery() {
  return useQuery<EmployerExamCard[]>({
    queryKey: ["employer-exams"],
    queryFn: async () => {
      const { data } = await apiClient.get<EmployerExamCard[]>("/exams?panel=employer");
      return data;
    },
  });
}

export function useCandidateExamsQuery(candidateEmail: string) {
  return useQuery<CandidateExamCard[]>({
    queryKey: ["candidate-exams", candidateEmail],
    enabled: candidateEmail.length > 0,
    queryFn: async () => {
      const endpoint =
        "/exams?panel=candidate&candidateEmail=" + encodeURIComponent(candidateEmail);
      const { data } = await apiClient.get<CandidateExamCard[]>(endpoint);
      return data;
    },
  });
}

export function useExamDetailsQuery(examId: string) {
  return useQuery<Exam>({
    queryKey: ["exam", examId],
    enabled: examId.length > 0,
    queryFn: async () => {
      const { data } = await apiClient.get<Exam>("/exams/" + examId);
      return data;
    },
  });
}

export function useCandidateSubmissionsQuery(examId: string) {
  return useQuery<CandidateSubmission[]>({
    queryKey: ["candidate-submissions", examId],
    enabled: examId.length > 0,
    queryFn: async () => {
      const { data } = await apiClient.get<CandidateSubmission[]>(
        "/exams/" + examId + "?include=submissions",
      );
      return data;
    },
  });
}

export function useCreateExamMutation() {
  const queryClient = useQueryClient();

  return useMutation<Exam, Error, CreateExamSchema & { questions: Exam["questions"] }>({
    mutationFn: async (payload) => {
      try {
        const { data } = await apiClient.post<Exam>("/exams", payload);
        return data;
      } catch (error) {
        throw new Error(errorMessage(error));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employer-exams"] });
    },
  });
}

export function useSubmitExamMutation() {
  return useMutation<SubmissionResult, Error, SubmissionInput>({
    mutationFn: async (payload) => {
      try {
        const { data } = await apiClient.post<SubmissionResult>(
          "/exams/" + payload.examId + "/submit",
          payload,
        );
        return data;
      } catch (error) {
        throw new Error(errorMessage(error));
      }
    },
  });
}
