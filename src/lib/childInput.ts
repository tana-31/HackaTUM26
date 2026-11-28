import { z } from "zod";

export const ChildInput = z.object({
  firstName: z.string().trim().min(1).max(40),
  lastInitial: z.string().trim().min(1).max(2).transform((s) => s[0].toUpperCase()),
  birthMonth: z.coerce.number().int().min(1).max(12),
  birthYear: z.coerce.number().int().min(2015).max(2030),
  homeLanguages: z.string().trim().default("de").transform((s) => s.toLowerCase().replace(/\s/g, "") || "de"),
  germanSinceYear: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(2015).max(2030).nullable()),
  consentGiven: z.preprocess((v) => v === true || ["true", "1", "ja", "yes", "x"].includes(String(v).toLowerCase().trim()), z.boolean()),
});
