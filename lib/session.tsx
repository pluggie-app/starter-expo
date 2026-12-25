import type { AuthUser } from "@pluggie/sdk/client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { pluggie } from "./pluggie";

interface Session {
  user: AuthUser | null;
  /** False until the stored session has been read. */
  ready: boolean;
}

const SessionContext = createContext<Session>({ user: null, ready: false });

/** Follows `auth.onChange`, so a sign-in, a sign-out or a revoked session re-renders the app. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ user: null, ready: false });
  const [failure, setFailure] = useState<unknown>(null);

  useEffect(() => {
    let live = true;
    const stop = pluggie.auth.onChange((user) => live && setSession({ user, ready: true }));
    pluggie.auth.ready.then(
      () => live && setSession({ user: pluggie.auth.user, ready: true }),
      (error: unknown) => live && setFailure(error),
    );
    return () => {
      live = false;
      stop();
    };
  }, []);

  // Rethrown in render so the router's error screen shows it.
  if (failure !== null) throw failure;
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export const useSession = (): Session => useContext(SessionContext);
