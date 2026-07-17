import { isApiError } from "./errors";

export function shouldRetryApiRequest(failureCount: number, error: unknown) {
  if (isApiError(error) && ["unauthenticated", "forbidden", "not-found", "contract"].includes(error.kind)) {
    return false;
  }
  return failureCount < 2;
}
