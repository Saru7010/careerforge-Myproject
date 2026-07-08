import { z } from "zod";

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url("VITE_API_BASE_URL must be a valid URL"),
  VITE_APP_NAME: z.string().default("CareerForge AI"),
  VITE_ENABLE_MOCKS: z.preprocess((val) => val === "true", z.boolean()).default(false),
});

export const env = envSchema.parse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_ENABLE_MOCKS: import.meta.env.VITE_ENABLE_MOCKS,
});
