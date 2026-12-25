import { createPluggieClient } from "@pluggie/sdk/client";
import { fetch as streamingFetch } from "expo/fetch";
import { readEnv } from "./env";
import { createSessionStorage } from "./storage";

// Expo inlines only literal `process.env.EXPO_PUBLIC_*` reads, so each one is spelled out.
const env = readEnv({
  url: process.env.EXPO_PUBLIC_PLUGGIE_URL,
  environment: process.env.EXPO_PUBLIC_PLUGGIE_ENVIRONMENT,
  publishableKey: process.env.EXPO_PUBLIC_PLUGGIE_PUBLISHABLE_KEY,
});

/** The one client: sign-in, collections, push and services. Import it wherever it is needed. */
export const pluggie = createPluggieClient({
  ...env,
  storage: createSessionStorage(),
  // expo/fetch streams response bodies, which the live change feed needs on a phone.
  fetch: streamingFetch,
});
