import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "./api";
import { clearCookieJar } from "./cookies";
import { setUnauthorizedHandler } from "./api";

type AuthStatus = "loading" | "signedOut" | "needsVerify" | "signedIn";

type AuthContextValue = {
  status: AuthStatus;
  busy: boolean;
  error?: string;
  notice?: string;
  login: (identifier: string, password: string) => Promise<void>;
  verify: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();

  const refresh = useCallback(async () => {
    setStatus("loading");
    setError(undefined);
    setNotice(undefined);

    const result = await api.getMyServers();
    if (result.ok) {
      setStatus("signedIn");
      return;
    }

    setStatus("signedOut");
  }, []);

  const signOut = useCallback(async () => {
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await api.logout();
    } finally {
      await clearCookieJar();
      setBusy(false);
      setStatus("signedOut");
    }
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    setBusy(true);
    setError(undefined);
    setNotice(undefined);

    const result = await api.login(identifier, password);

    if (result.ok) {
      if (result.status === 202) {
        setStatus("needsVerify");
        setNotice(result.data?.message || "Verification required.");
      } else {
        setStatus("signedIn");
      }
      setBusy(false);
      return;
    }

    setError(result.error || "Login failed.");
    setStatus("signedOut");
    setBusy(false);
  }, []);

  const verify = useCallback(async (code: string) => {
    setBusy(true);
    setError(undefined);
    setNotice(undefined);

    const result = await api.verify(code);
    if (result.ok) {
      setStatus("signedIn");
      setBusy(false);
      return;
    }

    setError(result.error || "Verification failed.");
    setBusy(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
  }, [signOut]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ status, busy, error, notice, login, verify, signOut, refresh }),
    [status, busy, error, notice, login, verify, signOut, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
