import { describe, expect, it, vi } from "vitest";
import { NightOwlApiClient } from "./client";
import { courseWorkspaceFixture, learningContextFixture, masteryFixture } from "@/test/milestone5Fixtures";

const principal = {
  actor_id: "student:Avery",
  permissions: ["learning:read"],
  role: "student",
  subject: "oidc-subject"
};

function response(body: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (!headers.has("X-API-Version")) {
    headers.set("X-API-Version", "v1");
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

describe("NightOwlApiClient", () => {
  it("reads and validates the verified principal with only a bearer credential", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(response({ api_version: "v1", data: principal }));
    const client = new NightOwlApiClient(async () => "access-token", fetchImpl);

    await expect(client.readPrincipal()).resolves.toEqual(principal);
    expect(fetchImpl).toHaveBeenCalledWith("/api/v1/me", {
      headers: {
        Accept: "application/json",
        Authorization: "Bearer access-token"
      },
      method: "GET"
    });
    expect(JSON.stringify(fetchImpl.mock.calls[0])).not.toContain("Night-Owl-Actor");
  });

  it.each([
    [401, "unauthenticated"],
    [403, "forbidden"],
    [404, "not-found"],
    [503, "server"]
  ] as const)("maps status %s to %s", async (status, kind) => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(response({
      error: { message: "Request rejected." }
    }, { status }));
    const client = new NightOwlApiClient(async () => "access-token", fetchImpl);

    await expect(client.readPrincipal()).rejects.toMatchObject({ kind, status, message: "Request rejected." });
  });

  it("classifies a network failure as offline", async () => {
    const client = new NightOwlApiClient(
      async () => "access-token",
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError("Failed to fetch"))
    );

    await expect(client.readPrincipal()).rejects.toMatchObject({ kind: "offline" });
  });

  it("classifies a transient token-renewal failure as offline", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const client = new NightOwlApiClient(async () => {
      throw new Error("identity unavailable");
    }, fetchImpl);

    await expect(client.readPrincipal()).rejects.toMatchObject({ kind: "offline" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("rejects malformed or unversioned success responses", async () => {
    const invalidContract = new NightOwlApiClient(
      async () => "access-token",
      vi.fn<typeof fetch>().mockResolvedValue(response({ api_version: "v1", data: { ...principal, role: 12 } }))
    );
    const missingHeader = new NightOwlApiClient(
      async () => "access-token",
      vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ api_version: "v1", data: principal })))
    );

    await expect(invalidContract.readPrincipal()).rejects.toMatchObject({ kind: "contract" });
    await expect(missingHeader.readPrincipal()).rejects.toMatchObject({ kind: "contract" });
  });

  it("fails before fetch when no renewable browser session exists", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const onAccessFailure = vi.fn();
    const client = new NightOwlApiClient(async () => null, fetchImpl, onAccessFailure);

    await expect(client.readPrincipal()).rejects.toMatchObject({ kind: "unauthenticated", status: 401 });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(onAccessFailure).toHaveBeenCalledOnce();
    expect(onAccessFailure).toHaveBeenCalledWith("unauthenticated");
  });

  it("reads strict student learning, workspace, and mastery responses", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      const data = {
        "/api/v1/me/learning-context": learningContextFixture,
        "/api/v1/courses/21/workspace": courseWorkspaceFixture,
        "/api/v1/me/mastery": masteryFixture
      }[String(input)];
      if (!data) throw new Error(`Unexpected request: ${String(input)}`);
      return response({ api_version: "v1", data });
    });
    const client = new NightOwlApiClient(async () => "access-token", fetchImpl);

    await expect(client.readStudentLearningContext()).resolves.toEqual(learningContextFixture);
    await expect(client.readCourseWorkspace(21)).resolves.toEqual(courseWorkspaceFixture);
    await expect(client.readStudentMastery()).resolves.toEqual(masteryFixture);
  });

  it("rejects a non-positive or unsafe course id before making a request", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const client = new NightOwlApiClient(async () => "access-token", fetchImpl);

    await expect(client.readCourseWorkspace(0)).rejects.toMatchObject({ kind: "not-found", status: 404 });
    await expect(client.readCourseWorkspace(Number.MAX_SAFE_INTEGER + 1)).rejects.toMatchObject({ kind: "not-found" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("normalizes a lazy learning-contract load failure as offline", async () => {
    vi.resetModules();
    vi.doMock("./learningContracts", () => {
      throw new TypeError("Failed to fetch dynamically imported module");
    });

    try {
      const { NightOwlApiClient: LazyClient } = await import("./client");
      const fetchImpl = vi.fn<typeof fetch>();
      const client = new LazyClient(async () => "access-token", fetchImpl);

      await expect(client.readStudentLearningContext()).rejects.toMatchObject({
        kind: "offline",
        message: "Night Owl could not load the learning workspace."
      });
      expect(fetchImpl).not.toHaveBeenCalled();
    } finally {
      vi.doUnmock("./learningContracts");
      vi.resetModules();
    }
  });
});
