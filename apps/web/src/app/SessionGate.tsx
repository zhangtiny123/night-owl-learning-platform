import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";
import { useApiClient } from "@/api/ApiProvider";
import type { Principal } from "@/api/contracts";
import { isApiError } from "@/api/errors";
import { shouldRetryApiRequest } from "@/api/queryPolicy";
import { useAuth } from "@/auth/AuthProvider";
import { FoundationState } from "./FoundationState";
import { Redirect, useNavigation } from "./navigation";

export function SessionGate({
  children,
  requiredRole
}: {
  children: (principal: Principal) => ReactNode;
  requiredRole?: string;
}) {
  const auth = useAuth();
  const api = useApiClient();
  const location = useNavigation();
  const principal = useQuery({
    enabled: auth.status === "authenticated",
    queryFn: () => api.readPrincipal(),
    queryKey: ["v1", "principal"],
    retry: shouldRetryApiRequest
  });
  const sessionRejected = isApiError(principal.error) && principal.error.kind === "unauthenticated";

  useEffect(() => {
    if (sessionRejected) {
      auth.invalidateSession();
    }
  }, [auth, sessionRejected]);

  if (auth.status === "checking") {
    return <FoundationState message="Restoring your secure browser session." title="Opening your workspace…" />;
  }
  if (auth.status === "anonymous") {
    const returnTo = `${location.pathname}${location.search}${location.hash}`;
    return <Redirect to={`/login?returnTo=${encodeURIComponent(returnTo)}`} />;
  }
  if (principal.isPending) {
    return <FoundationState message="Confirming your workspace permissions." title="Verifying your account…" />;
  }
  if (principal.error) {
    if (isApiError(principal.error)) {
      if (principal.error.kind === "unauthenticated") {
        return <Redirect to="/login?reason=session-ended" />;
      }
      if (principal.error.kind === "forbidden") {
        return <Redirect to="/forbidden" />;
      }
      if (principal.error.kind === "offline") {
        return <Redirect to={`/offline?returnTo=${encodeURIComponent(location.pathname)}`} />;
      }
    }
    return (
      <FoundationState
        action={<button className="text-sm font-semibold text-amber-300 underline" onClick={() => void principal.refetch()} type="button">Try again</button>}
        message={principal.error instanceof Error ? principal.error.message : "The account service is unavailable."}
        title="We could not verify your workspace"
      />
    );
  }
  if (!principal.data) {
    return <FoundationState message="Confirming your workspace permissions." title="Verifying your account…" />;
  }
  if (requiredRole && principal.data.role !== requiredRole) {
    return <Redirect to="/forbidden" />;
  }
  return <>{children(principal.data)}</>;
}
