// Prints per-session skill lights and the overall light for each child.
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { loadChild } from "../src/lib/children";

async function main() {
  const t = await prisma.teacher.findFirstOrThrow();
  const kids = await prisma.child.findMany();
  for (const k of kids) {
    const d = (await loadChild(k.id, t.id))!;
    console.log(`\n${k.firstName} (${d.ageNow}m, ${k.homeLanguages}) => ${d.overall.light.toUpperCase()} [${d.overall.triggers.join(",")}]`);
    for (const s of d.valid) {
      const m = s.metrics;
      console.log(`  age ${s.ageMonths} echo=${m.echoScore}(${s.lights.echo}) SL=${m.sentenceLength?.toFixed(1)}(${s.lights.sentenceLength}) WV=${m.wordVariety}(${s.lights.wordVariety}) GR=${m.grammarErrorRate?.toFixed(2)}(${s.lights.grammar}) CS=${m.complexSentences}(${s.lights.complexSentences}) SP=${m.storyParts}(${s.lights.storyParts})`);
    }
  }
}
main().finally(() => prisma.$disconnect());
