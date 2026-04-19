import { mockDb } from "@/lib/server/mock-db";
import { NextResponse } from "next/server";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const examId = params.id;
  const url = new URL(request.url);
  const include = url.searchParams.get("include");

  if (include === "submissions") {
    return NextResponse.json(mockDb.listSubmissions(examId));
  }

  const exam = mockDb.findExam(examId);

  if (!exam) {
    return NextResponse.json({ message: "Exam not found" }, { status: 404 });
  }

  return NextResponse.json(exam);
}
