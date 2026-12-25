import type { SignUpResult } from "@pluggie/sdk/client";

/** Which form the sign-in screen shows next. */
export type Step =
  | { kind: "credentials" }
  | { kind: "confirm"; verificationId: string; email: string }
  | { kind: "mfa"; mfaToken: string }
  | { kind: "done" };

/** The code step appears only when the server asks for one: a mailed code, or an MFA challenge. */
export function nextStep(result: SignUpResult): Step {
  switch (result.status) {
    case "signed_in":
      return { kind: "done" };
    case "mfa_required":
      return { kind: "mfa", mfaToken: result.mfaToken };
    case "verification_sent":
      return { kind: "confirm", verificationId: result.verificationId, email: result.email };
  }
}
