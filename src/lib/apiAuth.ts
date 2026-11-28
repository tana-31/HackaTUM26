import { NextResponse } from "next/server";
import { currentTeacherId } from "@/lib/auth";

export async function teacherOr401() {
  const id = await currentTeacherId();
  return id ? { id, error: null } : { id: null, error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
}
