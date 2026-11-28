import { createHmac } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import type { Lang } from "@/lib/i18n";

const SECRET = process.env.SESSION_SECRET || "plappi-demo-secret";
const COOKIE = "plappi_session";

const sign = (v: string) => createHmac("sha256", SECRET).update(v).digest("hex").slice(0, 32);

export async function setLogin(teacherId: string) {
  (await cookies()).set(COOKIE, `${teacherId}.${sign(teacherId)}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
}
export async function clearLogin() {
  (await cookies()).delete(COOKIE);
}
export async function currentTeacherId(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [id, sig] = v.split(".");
  return sig === sign(id) ? id : null;
}
export async function requireTeacher() {
  const id = await currentTeacherId();
  const teacher = id ? await prisma.teacher.findUnique({ where: { id }, include: { groups: true } }) : null;
  if (!teacher) redirect("/login");
  return teacher;
}
export async function getLang(): Promise<Lang> {
  // English by default; German only when the teacher picked it
  return (await cookies()).get("lang")?.value === "de" ? "de" : "en";
}
