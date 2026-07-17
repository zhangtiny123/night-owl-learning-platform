import type { ZodType } from "zod";
import {
  dashboardEnvelopeSchema,
  principalEnvelopeSchema,
  type Principal,
  type StudentDashboard
} from "./contracts";
import { ApiError, type ApiErrorKind } from "./errors";

type AccessTokenProvider = () => Promise<string | null>;

const errorKindByStatus: Partial<Record<number, ApiErrorKind>> = {
  401: "unauthenticated",
  403: "forbidden",
  404: "not-found"
};

export class NightOwlApiClient {
  private readonly getAccessToken: AccessTokenProvider;
  private readonly fetchImpl: typeof fetch;

  constructor(getAccessToken: AccessTokenProvider, fetchImpl: typeof fetch = (...arguments_) => fetch(...arguments_)) {
    this.getAccessToken = getAccessToken;
    this.fetchImpl = fetchImpl;
  }

  async readPrincipal(): Promise<Principal> {
    return this.get("/api/v1/me", principalEnvelopeSchema);
  }

  async readStudentDashboard(): Promise<StudentDashboard> {
    return this.get("/api/v1/me/dashboard", dashboardEnvelopeSchema);
  }

  private async get<T>(path: string, schema: ZodType<{ api_version: "v1"; data: T }>): Promise<T> {
    let accessToken: string | null;
    try {
      accessToken = await this.getAccessToken();
    } catch {
      throw new ApiError("offline", "Night Owl could not renew the identity session.");
    }
    if (!accessToken) {
      throw new ApiError("unauthenticated", "Your session has ended. Sign in again.", 401);
    }

    let response: Response;
    try {
      response = await this.fetchImpl(path, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        method: "GET"
      });
    } catch {
      throw new ApiError("offline", "Night Owl could not reach the learning service.");
    }

    if (!response.ok) {
      const kind = errorKindByStatus[response.status] ?? "server";
      throw new ApiError(kind, await readErrorMessage(response, kind), response.status);
    }

    const version = response.headers.get("X-API-Version");
    if (version !== "v1") {
      throw new ApiError("contract", "The learning service returned an unsupported API version.");
    }

    const body = await readJson(response);
    const result = schema.safeParse(body);
    if (!result.success) {
      throw new ApiError("contract", "The learning service returned an invalid response.");
    }
    return result.data.data;
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ApiError("contract", "The learning service returned unreadable data.");
  }
}

async function readErrorMessage(response: Response, kind: ApiErrorKind): Promise<string> {
  const fallback = {
    unauthenticated: "Your session has ended. Sign in again.",
    forbidden: "You do not have permission to open this workspace.",
    "not-found": "The requested academic record was not found.",
    offline: "Night Owl could not reach the learning service.",
    server: "The learning service is temporarily unavailable.",
    contract: "The learning service returned an invalid response."
  }[kind];

  try {
    const body = await response.json() as { error?: { message?: unknown } };
    return typeof body.error?.message === "string" && body.error.message.trim()
      ? body.error.message
      : fallback;
  } catch {
    return fallback;
  }
}
