import { describe, expect, it } from "vitest";
import { nextStep } from "./sign-in-flow";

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

describe("nextStep", () => {
  it("is done once signed in", () => {
    expect(nextStep({ status: "signed_in", user })).toEqual({ kind: "done" });
  });

  it("asks for the authenticator code only on an MFA challenge", () => {
    expect(
      nextStep({ status: "mfa_required", mfaToken: "m1", expiresAt: "2026-01-01T00:05:00Z" }),
    ).toEqual({ kind: "mfa", mfaToken: "m1" });
  });

  it("asks for the mailed code after sign-up", () => {
    expect(
      nextStep({ status: "verification_sent", verificationId: "v1", email: "ada@example.com" }),
    ).toEqual({ kind: "confirm", verificationId: "v1", email: "ada@example.com" });
  });
});
