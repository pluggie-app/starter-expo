import { describe, expect, it, vi } from "vitest";

vi.mock("expo-secure-store", () => ({}));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));

import { secureStoreAdapter } from "./storage";

describe("secureStoreAdapter", () => {
  it("maps the SDK's storage onto the secure store", async () => {
    const data = new Map<string, string>();
    const adapter = secureStoreAdapter({
      getItemAsync: async (key) => data.get(key) ?? null,
      setItemAsync: async (key, value) => void data.set(key, value),
      deleteItemAsync: async (key) => void data.delete(key),
    });

    await adapter.setItem("k", "v");
    expect(await adapter.getItem("k")).toBe("v");
    await adapter.removeItem("k");
    expect(await adapter.getItem("k")).toBeNull();
  });
});
