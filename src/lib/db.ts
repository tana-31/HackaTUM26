import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

// On Vercel the project folder is read-only, so we copy the bundled demo
// database (prisma/demo.db) to /tmp and use that. Locally nothing changes.
function datasourceUrl(): string | undefined {
  if (!process.env.VERCEL) return undefined;
  const target = "/tmp/plappi.db";
  if (!fs.existsSync(target)) {
    fs.copyFileSync(path.join(process.cwd(), "prisma", "demo.db"), target);
  }
  return `file:${target}`;
}

const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient({ datasourceUrl: datasourceUrl() });
g.prisma = prisma;
