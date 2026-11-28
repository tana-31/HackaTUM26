// Central env access. MOCK mode is on when MOCK_AI=true or keys are missing.
export const env = {
  mock: process.env.MOCK_AI !== "false",
  openaiKey: process.env.OPENAI_API_KEY || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  transcribeModel: process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe",
  ttsModel: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
  teacherPin: process.env.TEACHER_PIN || "1234",
  retentionDays: Number(process.env.AUDIO_RETENTION_DAYS || 30),
};
export const useMockTranscribe = () => env.mock || !env.openaiKey;
export const useMockAnalyze = () => env.mock || !env.anthropicKey;
