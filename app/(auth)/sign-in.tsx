import type { SignUpResult } from "@pluggie/sdk/client";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { pluggie } from "../../lib/pluggie";
import { nextStep, type Step } from "../../lib/sign-in-flow";

export default function SignIn() {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [step, setStep] = useState<Step>({ kind: "credentials" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<SignUpResult>) {
    setBusy(true);
    setError(null);
    try {
      setStep(nextStep(await action()));
      setCode("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }

  function submit() {
    const { auth } = pluggie;
    if (step.kind === "confirm")
      return run(() => auth.confirmSignUp({ verificationId: step.verificationId, code }));
    if (step.kind === "mfa") return run(() => auth.completeMfa({ mfaToken: step.mfaToken, code }));
    return run(() => (mode === "sign-in" ? auth.signIn : auth.signUp)({ email, password }));
  }

  const needsCode = step.kind === "confirm" || step.kind === "mfa";
  return (
    <View style={styles.page}>
      <Text accessibilityRole="header" style={styles.title}>
        {mode === "sign-in" ? "Sign in" : "Create account"}
      </Text>
      {needsCode ? (
        <TextInput
          accessibilityLabel={step.kind === "mfa" ? "Authenticator code" : "Emailed code"}
          placeholder={step.kind === "mfa" ? "Authenticator code" : "Code from your email"}
          autoComplete="one-time-code"
          keyboardType="number-pad"
          value={code}
          onChangeText={setCode}
          style={styles.input}
        />
      ) : (
        <>
          <TextInput
            accessibilityLabel="Email"
            placeholder="Email"
            autoComplete="email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
          />
          <TextInput
            accessibilityLabel="Password"
            placeholder="Password"
            autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
            style={styles.input}
          />
        </>
      )}
      {error !== null && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      <Pressable accessibilityRole="button" disabled={busy} onPress={submit} style={styles.button}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
      </Pressable>
      {!needsCode && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}
        >
          <Text style={styles.link}>
            {mode === "sign-in" ? "New here? Create an account" : "Have an account? Sign in"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: "center", gap: 12, padding: 24 },
  title: { fontSize: 24, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#c8c8c8", borderRadius: 8, padding: 12, fontSize: 16 },
  button: { backgroundColor: "#111", borderRadius: 8, padding: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16 },
  link: { color: "#555", textAlign: "center" },
  error: { color: "#b00020" },
});
