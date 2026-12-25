import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  store: new Map<string, string>(),
}));

vi.mock("expo/fetch", () => ({ fetch: mocks.fetch }));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-secure-store", () => ({
  getItemAsync: async (key: string) => mocks.store.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mocks.store.set(key, value),
  deleteItemAsync: async (key: string) => void mocks.store.delete(key),
}));

const user = {
  id: "u1",
  email: "ada@example.com",
  emailVerified: true,
  name: null,
  status: "active",
  providers: [],
  mfa: false,
  lastSignInAt: null,
  createdAt: "2026-01-01T00:00:00Z",
};

beforeEach(() => {
  vi.resetModules();
  mocks.store.clear();
  mocks.fetch.mockReset();
  vi.stubEnv("EXPO_PUBLIC_PLUGGIE_URL", "https://api.pluggie.app");
  vi.stubEnv("EXPO_PUBLIC_PLUGGIE_ENVIRONMENT", "env_123");
  vi.stubEnv("EXPO_PUBLIC_PLUGGIE_PUBLISHABLE_KEY", "plg_pk_abc");
});

describe("the client module", () => {
  it("signs in through the environment's issuer and keeps the session in the secure store", async () => {
    mocks.fetch.mockResolvedValue(
      Response.json({
        status: "signed_in",
        accessToken: "a",
        tokenType: "Bearer",
        expiresIn: 3600,
        refreshToken: "r",
        refreshExpiresAt: "2999-01-01T00:00:00Z",
        user,
      }),
    );
    const { pluggie } = await import("./pluggie");
    await pluggie.auth.ready;
    const heard: (string | null)[] = [];
    pluggie.auth.onChange((next) => heard.push(next?.id ?? null));

    await pluggie.auth.signIn({ email: "ada@example.com", password: "pw" });

    expect(String(mocks.fetch.mock.calls[0]?.[0])).toBe(
      "https://api.pluggie.app/api/v1/_svc/auth/id/env_123/sign-in",
    );
    expect(heard).toEqual(["u1"]);
    expect(mocks.store.has("pluggie.session.env_123")).toBe(true);
  });

  it("fails fast when the public environment is missing", async () => {
    vi.stubEnv("EXPO_PUBLIC_PLUGGIE_PUBLISHABLE_KEY", "");
    await expect(import("./pluggie")).rejects.toThrow(/EXPO_PUBLIC_PLUGGIE_PUBLISHABLE_KEY/);
  });
});
