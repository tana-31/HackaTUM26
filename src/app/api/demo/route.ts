import { NextResponse } from "next/server";
import { teacherOr401 } from "@/lib/apiAuth";
import { getLang } from "@/lib/auth";
import { clearSessions, loadDemo } from "@/lib/demoData";

/** Demo tools from the profile menu. action: "fresh" = remove all sessions, "demo" = reload demo children. */
export async function POST(req: Request) {
  const auth = await teacherOr401();
  if (auth.error) return auth.error;
  const { action } = await req.json().catch(() => ({}));
  if (action === "fresh") return NextResponse.json({ ok: true, removed: await clearSessions(auth.id!) });
  if (action === "demo") {
    await loadDemo(auth.id!, await getLang());
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}
