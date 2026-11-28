export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { cleanupOldAudio } = await import("@/lib/audio");
    await cleanupOldAudio().catch((e) => console.warn("[cleanup]", e));
  }
}
