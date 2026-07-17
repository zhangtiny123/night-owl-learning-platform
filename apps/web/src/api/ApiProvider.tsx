import { useQueryClient } from "@tanstack/react-query";
import { createContext, type ReactNode, useCallback, useContext, useMemo } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useNavigation } from "@/app/navigation";
import type { Principal } from "./contracts";
import {
  clearAllProtectedQueryData,
  clearProtectedActorData,
  identityQueryKeys
} from "@/queryClient";
import type { AccessFailureKind } from "./client";
import { NightOwlApiClient } from "./client";

const ApiContext = createContext<NightOwlApiClient | null>(null);

export function ApiProvider({ children }: { children: ReactNode }) {
  const { getAccessToken, invalidateSession } = useAuth();
  const { navigate } = useNavigation();
  const queryClient = useQueryClient();
  const handleAccessFailure = useCallback((kind: AccessFailureKind) => {
    if (kind === "unauthenticated") {
      invalidateSession();
      return;
    }
    const principal = queryClient.getQueryData<Principal>(identityQueryKeys.principal);
    if (principal) {
      void clearProtectedActorData(queryClient, principal.actor_id);
    } else {
      void clearAllProtectedQueryData(queryClient);
    }
    navigate("/forbidden", { replace: true });
  }, [invalidateSession, navigate, queryClient]);
  const client = useMemo(
    () => new NightOwlApiClient(getAccessToken, undefined, handleAccessFailure),
    [getAccessToken, handleAccessFailure]
  );
  return <ApiContext.Provider value={client}>{children}</ApiContext.Provider>;
}

export function useApiClient() {
  const client = useContext(ApiContext);
  if (!client) {
    throw new Error("useApiClient must be used inside ApiProvider.");
  }
  return client;
}
