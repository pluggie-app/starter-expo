import { z } from "zod";

const envSchema = z.object({
  url: z.url(),
  environment: z.string().min(1),
  publishableKey: z.string().startsWith("plg_pk_", "must be a publishable key (plg_pk_…)"),
});

export type PluggieEnv = z.infer<typeof envSchema>;

/** Parses the app's public environment; throws with what to set when it is incomplete. */
export function readEnv(raw: Partial<Record<keyof PluggieEnv, string>>): PluggieEnv {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success)
    throw new Error(
      `Fill in EXPO_PUBLIC_PLUGGIE_URL, EXPO_PUBLIC_PLUGGIE_ENVIRONMENT and EXPO_PUBLIC_PLUGGIE_PUBLISHABLE_KEY in .env (see .env.example)\n${z.prettifyError(parsed.error)}`,
    );
  return parsed.data;
}
