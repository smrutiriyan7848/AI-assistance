"use client";

import {
  onIdTokenChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseClientConfigured);
  const [error, setError] = useState<string | null>(
    isFirebaseClientConfigured ? null : "Firebase client configuration is missing."
  );

  useEffect(() => {
    if (!isFirebaseClientConfigured) {
      return;
    }

    const auth = getFirebaseClientAuth();

    const unsubscribe = onIdTokenChanged(auth, async (nextUser) => {
      try {
        if (!nextUser) {
          const credential = await signInAnonymously(auth);
          setUser(credential.user);
          setError(null);
          setLoading(false);
          return;
        }

        setUser(nextUser);
        setError(null);
        setLoading(false);
      } catch (authError) {
        setUser(null);
        setLoading(false);
        setError(
          authError instanceof Error
            ? authError.message
            : "Failed to initialize anonymous auth."
        );
      }
    });

    return () => unsubscribe();
  }, []);

  const value = useMemo(
    () => ({ user, loading, error }),
    [user, loading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
