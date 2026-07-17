import { describe, expect, it, vi } from "vitest";
import { MemoryStorage } from "../test/memoryStorage";
import type { OidcConfig } from "./config";
import { OidcClient } from "./oidcClient";
import { SessionStore } from "./session";

const config: OidcConfig = {
  clientId: "night-owl-web",
  issuer: "https://identity.test/realms/night-owl",
  postLogoutRedirectUri: "https://app.test/login",
  redirectUri: "https://app.test/auth/callback",
  scopes: "openid profile email"
};

const metadata = {
  authorization_endpoint: `${config.issuer}/protocol/openid-connect/auth`,
  end_session_endpoint: `${config.issuer}/protocol/openid-connect/logout`,
  issuer: config.issuer,
  token_endpoint: `${config.issuer}/protocol/openid-connect/token`
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json" },
    status
  });
}

describe("OidcClient", () => {
  it("creates an S256 authorization request and stores the verifier outside the URL", async () => {
    const storage = new MemoryStorage();
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(metadata));
    const client = new OidcClient(config, new SessionStore(storage), fetchImpl, () => 10_000);

    const authorizationUrl = new URL(await client.createAuthorizationUrl("/student"));
    const transaction = new SessionStore(storage).readTransaction();

    expect(authorizationUrl.origin).toBe("https://identity.test");
    expect(authorizationUrl.searchParams.get("response_type")).toBe("code");
    expect(authorizationUrl.searchParams.get("code_challenge_method")).toBe("S256");
    expect(authorizationUrl.searchParams.get("code_challenge")).toBeTruthy();
    expect(authorizationUrl.searchParams.get("code_verifier")).toBeNull();
    expect(transaction?.verifier.length).toBeGreaterThanOrEqual(43);
    expect(authorizationUrl.searchParams.get("state")).toBe(transaction?.state);
  });

  it("verifies callback state and exchanges the code with its PKCE verifier", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeTransaction({
      createdAt: 10_000,
      returnTo: "/student",
      state: "expected-state",
      verifier: "v".repeat(64)
    });
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(metadata))
      .mockResolvedValueOnce(jsonResponse({
        access_token: "access",
        expires_in: 300,
        id_token: "id",
        refresh_token: "refresh",
        token_type: "Bearer"
      }));
    const client = new OidcClient(config, store, fetchImpl, () => 20_000);

    await expect(client.completeAuthorization(
      "https://app.test/auth/callback?code=authorization-code&state=expected-state"
    )).resolves.toBe("/student");
    const tokenRequest = fetchImpl.mock.calls[1];
    expect(tokenRequest[0]).toBe(metadata.token_endpoint);
    expect(String(tokenRequest[1]?.body)).toContain("code_verifier=" + "v".repeat(64));
    expect(store.readSession()).toMatchObject({
      accessToken: "access",
      expiresAt: 320_000,
      refreshToken: "refresh"
    });
    expect(store.readTransaction()).toBeNull();
  });

  it("rejects mismatched callback state before contacting the token endpoint", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeTransaction({
      createdAt: 10_000,
      returnTo: "/student",
      state: "expected-state",
      verifier: "v".repeat(64)
    });
    const fetchImpl = vi.fn<typeof fetch>();
    const client = new OidcClient(config, store, fetchImpl, () => 20_000);

    await expect(client.completeAuthorization(
      "https://app.test/auth/callback?code=authorization-code&state=wrong-state"
    )).rejects.toThrow(/could not be verified/i);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(store.readTransaction()).toBeNull();
  });

  it("coalesces concurrent refreshes and rotates the stored access token", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeSession({
      accessToken: "expired",
      expiresAt: 10_000,
      refreshToken: "refresh",
      tokenType: "Bearer"
    });
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(metadata))
      .mockResolvedValueOnce(jsonResponse({
        access_token: "renewed",
        expires_in: 300,
        refresh_token: "rotated",
        token_type: "Bearer"
      }));
    const client = new OidcClient(config, store, fetchImpl, () => 20_000);

    await expect(Promise.all([client.getAccessToken(), client.getAccessToken()]))
      .resolves.toEqual(["renewed", "renewed"]);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(store.readSession()).toMatchObject({ accessToken: "renewed", refreshToken: "rotated" });
  });

  it("preserves a renewable session when refresh fails transiently", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeSession({
      accessToken: "expired",
      expiresAt: 10_000,
      refreshToken: "refresh",
      tokenType: "Bearer"
    });
    const client = new OidcClient(
      config,
      store,
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError("offline")),
      () => 20_000
    );

    await expect(client.getAccessToken()).rejects.toMatchObject({ terminal: false });
    expect(store.readSession()).toMatchObject({ accessToken: "expired", refreshToken: "refresh" });
  });

  it("preserves a renewable session when refresh is rate limited", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeSession({
      accessToken: "expired",
      expiresAt: 10_000,
      refreshToken: "refresh",
      tokenType: "Bearer"
    });
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(metadata))
      .mockResolvedValueOnce(jsonResponse({ error: "temporarily_unavailable" }, 429));
    const client = new OidcClient(config, store, fetchImpl, () => 20_000);

    await expect(client.getAccessToken()).rejects.toMatchObject({ terminal: false });
    expect(store.readSession()).toMatchObject({ accessToken: "expired", refreshToken: "refresh" });
  });

  it("clears a renewable session when the identity provider rejects refresh", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeSession({
      accessToken: "expired",
      expiresAt: 10_000,
      refreshToken: "invalid-refresh",
      tokenType: "Bearer"
    });
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(metadata))
      .mockResolvedValueOnce(jsonResponse({ error: "invalid_grant" }, 400));
    const client = new OidcClient(config, store, fetchImpl, () => 20_000);

    await expect(client.getAccessToken()).rejects.toMatchObject({ terminal: true });
    expect(store.readSession()).toBeNull();
  });

  it("logs out without placing an ID token in the end-session URL", async () => {
    const storage = new MemoryStorage();
    const store = new SessionStore(storage);
    store.writeSession({
      accessToken: "access",
      expiresAt: 30_000,
      refreshToken: "refresh",
      tokenType: "Bearer"
    });
    const client = new OidcClient(
      config,
      store,
      vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(metadata)),
      () => 20_000
    );

    const logoutUrl = new URL(await client.createLogoutUrl());

    expect(logoutUrl.searchParams.get("client_id")).toBe(config.clientId);
    expect(logoutUrl.searchParams.has("id_token_hint")).toBe(false);
    expect(store.readSession()).toBeNull();
  });
});
