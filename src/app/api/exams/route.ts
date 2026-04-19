import { mockDb } from "@/lib/server/mock-db";
import { Exam } from "@/types/exam";
import { NextResponse } from "next/server";

type CreateExamPayload = Omit<Exam, "id" | "candidates">;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const panel = url.searchParams.get("panel");

  if (panel === "employer") {
    return NextResponse.json(mockDb.listEmployerExams());
  }

  if (panel === "candidate") {
    const candidateEmail = url.searchParams.get("candidateEmail") ?? "";

    if (!candidateEmail) {
      return NextResponse.json({ message: "candidateEmail is required" }, { status: 400 });
    }

    return NextResponse.json(mockDb.listCandidateExams(candidateEmail));
  }

  return NextResponse.json({ message: "panel query param is required" }, { status: 400 });
}

export async function POST(request: Request) {
  const body = (await request.json()) as CreateExamPayload;

  const hasInvalidCounts =
    !Number.isInteger(body.totalCandidates) ||
    body.totalCandidates < 1 ||
    !Number.isInteger(body.totalSlots) ||
    body.totalSlots < 1 ||
    !Number.isInteger(body.questionSets) ||
    body.questionSets < 1;

  if (!body.title || !body.questions || body.questions.length === 0) {
    return NextResponse.json({ message: "Exam title and at least one question are required" }, { status: 400 });
  }
  if (hasInvalidCounts) {
    return NextResponse.json(
      { message: "Candidate count, slot count, and question set count must be whole numbers greater than 0" },
      { status: 400 },
    );
  }

  const created = mockDb.createExam(body);
  return NextResponse.json(created, { status: 201 });
}
