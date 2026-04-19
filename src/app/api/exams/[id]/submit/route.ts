import { mockDb } from "@/lib/server/mock-db";
import { NextResponse } from "next/server";

interface SubmitPayload {
  examId: string;
  candidateEmail: string;
  answers: Record<string, string | string[]>;
  tabSwitches: number;
  fullscreenExits: number;
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const body = (await request.json()) as SubmitPayload;

  if (!body.candidateEmail) {
    return NextResponse.json({ message: "candidateEmail is required" }, { status: 400 });
  }

  const result = mockDb.submitExam(
    params.id,
    body.candidateEmail,
    body.answers ?? {},
    body.tabSwitches ?? 0,
    body.fullscreenExits ?? 0,
  );

  if (!result) {
    return NextResponse.json({ message: "Exam not found" }, { status: 404 });
  }

  return NextResponse.json(result, { status: 201 });
}
