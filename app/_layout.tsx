import { Stack } from "expo-router";
import { SessionProvider, useSession } from "../lib/session";

function Screens() {
  const { user, ready } = useSession();
  if (!ready) return null;
  // A protected screen is unreachable while its guard is false: signing in or out moves the user.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="(auth)/sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="(app)/index" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <Screens />
    </SessionProvider>
  );
}
