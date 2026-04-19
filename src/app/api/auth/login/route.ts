import { mockDb } from "@/lib/server/mock-db";
import { Role } from "@/types/exam";
import { NextResponse } from "next/server";

interface LoginPayload {
  email?: string;
  password?: string;
  role?: Role;
}

export async function POST(request: Request) {
  const body = (await request.json()) as LoginPayload;

  if (!body.email || !body.password) {
    return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
  }

  const session = mockDb.login(body.email, body.password, body.role);

  if (!session) {
    return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
  }

  return NextResponse.json(session);
}
