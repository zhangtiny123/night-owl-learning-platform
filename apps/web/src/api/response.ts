import { ApiError, type ApiErrorKind } from "./errors"

export async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    throw new ApiError("contract", "The learning service returned unreadable data.")
  }
}

export async function readErrorMessage(response: Response, kind: ApiErrorKind): Promise<string> {
  const fallback = {
    unauthenticated: "Your session has ended. Sign in again.",
    forbidden: "You do not have permission to open this workspace.",
    "not-found": "The requested academic record was not found.",
    offline: "Night Owl could not reach the learning service.",
    server: "The learning service is temporarily unavailable.",
    contract: "The learning service returned an invalid response."
  }[kind]

  try {
    const body = (await response.json()) as { error?: { message?: unknown } }
    return typeof body.error?.message === "string" && body.error.message.trim()
      ? body.error.message
      : fallback
  } catch {
    return fallback
  }
}
