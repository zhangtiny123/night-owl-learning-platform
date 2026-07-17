import { isApiError } from "@/api/errors";

export function useProtectedQueryGuard(_actorId: string, error: unknown) {
  const unauthenticated = isApiError(error) && error.kind === "unauthenticated";
  const forbidden = isApiError(error) && error.kind === "forbidden";

  return {
    canRetainStaleData: isApiError(error) && ["offline", "server"].includes(error.kind),
    redirectTo: unauthenticated ? "/login?reason=session-ended" : forbidden ? "/forbidden" : null
  };
}
