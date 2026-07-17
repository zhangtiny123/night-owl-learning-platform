import { createContext, type ReactNode, useContext, useMemo } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { NightOwlApiClient } from "./client";

const ApiContext = createContext<NightOwlApiClient | null>(null);

export function ApiProvider({ children }: { children: ReactNode }) {
  const { getAccessToken } = useAuth();
  const client = useMemo(() => new NightOwlApiClient(getAccessToken), [getAccessToken]);
  return <ApiContext.Provider value={client}>{children}</ApiContext.Provider>;
}

export function useApiClient() {
  const client = useContext(ApiContext);
  if (!client) {
    throw new Error("useApiClient must be used inside ApiProvider.");
  }
  return client;
}
