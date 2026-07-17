import { describe, expect, it } from "vitest";
import {
  clearIdentityQueryData,
  clearProtectedActorData,
  createNightOwlQueryClient,
  identityQueryKeys,
  protectedQueryKey
} from "./queryClient";

describe("identity-scoped query data", () => {
  it("uses the verified actor in every protected server-state key", () => {
    expect(protectedQueryKey("student:Avery", "courses")).toEqual([
      "protected",
      "student:Avery",
      "courses"
    ]);
    expect(protectedQueryKey("student:Blake", "courses")).not.toEqual(
      protectedQueryKey("student:Avery", "courses")
    );
  });

  it("removes identity and protected data while retaining public cache entries", async () => {
    const queryClient = createNightOwlQueryClient();
    queryClient.setQueryData(identityQueryKeys.principal, { actor_id: "student:Avery" });
    queryClient.setQueryData(protectedQueryKey("student:Avery", "courses"), ["Avery course"]);
    queryClient.setQueryData(protectedQueryKey("student:Blake", "courses"), ["Blake course"]);
    queryClient.setQueryData(["public", "oidc-metadata"], { issuer: "night-owl" });

    await clearIdentityQueryData(queryClient);

    expect(queryClient.getQueryData(identityQueryKeys.principal)).toBeUndefined();
    expect(queryClient.getQueryData(protectedQueryKey("student:Avery", "courses"))).toBeUndefined();
    expect(queryClient.getQueryData(protectedQueryKey("student:Blake", "courses"))).toBeUndefined();
    expect(queryClient.getQueryData(["public", "oidc-metadata"])).toEqual({ issuer: "night-owl" });
  });

  it("removes one actor after permission revocation without exposing another actor's cache", async () => {
    const queryClient = createNightOwlQueryClient();
    queryClient.setQueryData(protectedQueryKey("student:Avery", "courses"), ["Avery course"]);
    queryClient.setQueryData(protectedQueryKey("student:Blake", "courses"), ["Blake course"]);

    await clearProtectedActorData(queryClient, "student:Avery");

    expect(queryClient.getQueryData(protectedQueryKey("student:Avery", "courses"))).toBeUndefined();
    expect(queryClient.getQueryData(protectedQueryKey("student:Blake", "courses"))).toEqual(["Blake course"]);
  });
});
