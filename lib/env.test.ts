import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

const valid = {
  url: "https://api.pluggie.app",
  environment: "env_123",
  publishableKey: "plg_pk_abc",
};

describe("readEnv", () => {
  it("returns a complete environment", () => {
    expect(readEnv(valid)).toEqual(valid);
  });

  it("names the variables to set when one is missing", () => {
    expect(() => readEnv({ ...valid, environment: undefined })).toThrow(
      /EXPO_PUBLIC_PLUGGIE_ENVIRONMENT/,
    );
  });

  it("refuses a key that is not publishable", () => {
    expect(() => readEnv({ ...valid, publishableKey: "plg_live_secret" })).toThrow(/plg_pk_/);
  });
});
