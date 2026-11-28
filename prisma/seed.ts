import "dotenv/config";
import fs from "fs";
import path from "path";
import { prisma } from "../src/lib/db";
import { hashPassword } from "../src/lib/password";
import { loadDemo } from "../src/lib/demoData";

// SEED_LANG=de npm run seed  → German demo. Default: English.
const lang = process.env.SEED_LANG === "de" ? "de" : "en";

async function main() {
  // remove old recordings (the demo database is rebuilt from scratch)
  const audioDir = path.join(process.cwd(), "storage", "audio");
  if (fs.existsSync(audioDir)) for (const f of fs.readdirSync(audioDir)) if (f !== ".gitkeep") fs.rmSync(path.join(audioDir, f));
  await prisma.sessionResult.deleteMany();
  await prisma.response.deleteMany();
  await prisma.session.deleteMany();
  await prisma.child.deleteMany();
  await prisma.group.deleteMany();
  await prisma.teacher.deleteMany();

  const teacher = await prisma.teacher.create({
    data: { name: "Frau Weber", email: "lehrerin@plappi.demo", passwordHash: hashPassword("plappi2026"), pin: process.env.TEACHER_PIN || "1234" },
  });
  await loadDemo(teacher.id, lang);
  console.log(`Seeded (${lang}): lehrerin@plappi.demo / plappi2026, 6 children with 3 sessions each.`);
}

main().finally(() => prisma.$disconnect());
