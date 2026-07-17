import { useQueryClient } from "@tanstack/react-query";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearIdentityQueryData } from "@/queryClient";
import { createOidcConfig } from "./config";
import { OidcClient } from "./oidcClient";

export type AuthStatus = "checking" | "anonymous" | "authenticated";

type AuthContextValue = {
  status: AuthStatus;
  error: string | null;
  beginLogin: (returnTo?: string) => Promise<void>;
  completeLogin: (callbackUrl: string) => Promise<string>;
  getAccessToken: () => Promise<string | null>;
  invalidateSession: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, client: suppliedClient }: { children: ReactNode; client?: OidcClient }) {
  const client = useMemo(() => suppliedClient ?? new OidcClient(createOidcConfig()), [suppliedClient]);
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    client.getAccessToken()
      .then((token) => {
        if (active) {
          setStatus(token ? "authenticated" : "anonymous");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "The saved session could not be restored.");
          setStatus(client.hasSession() ? "authenticated" : "anonymous");
        }
      });
    return () => {
      active = false;
    };
  }, [client]);

  const beginLogin = useCallback(async (returnTo?: string) => {
    setError(null);
    const authorizationUrl = await client.createAuthorizationUrl(returnTo);
    window.location.assign(authorizationUrl);
  }, [client]);

  const completeLogin = useCallback(async (callbackUrl: string) => {
    setError(null);
    const returnTo = await client.completeAuthorization(callbackUrl);
    await clearIdentityQueryData(queryClient);
    setStatus("authenticated");
    return returnTo;
  }, [client, queryClient]);

  const getAccessToken = useCallback(async () => {
    try {
      return await client.getAccessToken();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The saved session could not be renewed.");
      const hasSession = client.hasSession();
      if (!hasSession) {
        void clearIdentityQueryData(queryClient);
      }
      setStatus(hasSession ? "authenticated" : "anonymous");
      throw cause;
    }
  }, [client, queryClient]);

  const invalidateSession = useCallback(() => {
    client.clearSession();
    void clearIdentityQueryData(queryClient);
    setStatus("anonymous");
  }, [client, queryClient]);

  const signOut = useCallback(async () => {
    setStatus("anonymous");
    await clearIdentityQueryData(queryClient);
    const logoutUrl = await client.createLogoutUrl();
    window.location.assign(logoutUrl);
  }, [client, queryClient]);

  const value = useMemo<AuthContextValue>(() => ({
    beginLogin,
    completeLogin,
    error,
    getAccessToken,
    invalidateSession,
    signOut,
    status
  }), [beginLogin, completeLogin, error, getAccessToken, invalidateSession, signOut, status]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
