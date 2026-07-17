import { z } from "zod";
import type { OidcConfig } from "./config";
import { createPkcePair, createRandomValue } from "./pkce";
import { safeReturnPath, SessionStore, type OidcSession } from "./session";

const CALLBACK_MAX_AGE_MS = 10 * 60 * 1000;
const EXPIRY_SKEW_MS = 30 * 1000;
const TERMINAL_OAUTH_ERRORS = new Set(["invalid_client", "invalid_grant", "unauthorized_client"]);

const metadataSchema = z.object({
  issuer: z.string().url(),
  authorization_endpoint: z.string().url(),
  token_endpoint: z.string().url(),
  end_session_endpoint: z.string().url().optional()
}).passthrough();

const tokenSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1).optional(),
  id_token: z.string().min(1).optional(),
  expires_in: z.number().int().positive(),
  token_type: z.string().min(1)
}).passthrough();

type OidcMetadata = z.infer<typeof metadataSchema>;

export class OidcSessionError extends Error {
  readonly terminal: boolean;

  constructor(message: string, { terminal = true }: { terminal?: boolean } = {}) {
    super(message);
    this.name = "OidcSessionError";
    this.terminal = terminal;
  }
}

export class OidcClient {
  private metadataPromise?: Promise<OidcMetadata>;
  private refreshPromise?: Promise<string | null>;

  constructor(
    private readonly config: OidcConfig,
    private readonly store = new SessionStore(),
    private readonly fetchImpl: typeof fetch = (...arguments_) => fetch(...arguments_),
    private readonly now: () => number = Date.now
  ) {}

  hasSession() {
    return this.store.readSession() !== null;
  }

  async createAuthorizationUrl(returnTo?: string) {
    const metadata = await this.loadMetadata();
    const { challenge, verifier } = await createPkcePair();
    const state = createRandomValue();
    this.store.writeTransaction({
      createdAt: this.now(),
      returnTo: safeReturnPath(returnTo),
      state,
      verifier
    });

    const url = new URL(metadata.authorization_endpoint);
    url.search = new URLSearchParams({
      client_id: this.config.clientId,
      code_challenge: challenge,
      code_challenge_method: "S256",
      redirect_uri: this.config.redirectUri,
      response_type: "code",
      scope: this.config.scopes,
      state
    }).toString();
    return url.toString();
  }

  async completeAuthorization(callbackUrl: string) {
    const url = new URL(callbackUrl);
    const error = url.searchParams.get("error");
    if (error) {
      this.store.clearTransaction();
      throw new OidcSessionError("The identity provider did not complete sign-in.");
    }

    const transaction = this.store.readTransaction();
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    this.store.clearTransaction();
    if (!transaction || !code || !state || state !== transaction.state) {
      throw new OidcSessionError("The sign-in response could not be verified. Please try again.");
    }
    if (this.now() - transaction.createdAt > CALLBACK_MAX_AGE_MS) {
      throw new OidcSessionError("The sign-in response expired. Please try again.");
    }

    const token = await this.exchangeToken(new URLSearchParams({
      client_id: this.config.clientId,
      code,
      code_verifier: transaction.verifier,
      grant_type: "authorization_code",
      redirect_uri: this.config.redirectUri
    }));
    this.store.writeSession(this.toSession(token));
    return transaction.returnTo;
  }

  async getAccessToken(): Promise<string | null> {
    const session = this.store.readSession();
    if (!session) {
      return null;
    }
    if (session.expiresAt - EXPIRY_SKEW_MS > this.now()) {
      return session.accessToken;
    }
    if (!session.refreshToken) {
      this.store.clearSession();
      return null;
    }
    if (!this.refreshPromise) {
      this.refreshPromise = this.refresh(session).finally(() => {
        this.refreshPromise = undefined;
      });
    }
    return this.refreshPromise;
  }

  async createLogoutUrl() {
    this.store.clearSession();
    this.store.clearTransaction();
    let metadata: OidcMetadata;
    try {
      metadata = await this.loadMetadata();
    } catch {
      return this.config.postLogoutRedirectUri;
    }
    if (!metadata.end_session_endpoint) {
      return this.config.postLogoutRedirectUri;
    }
    const url = new URL(metadata.end_session_endpoint);
    url.searchParams.set("client_id", this.config.clientId);
    url.searchParams.set("post_logout_redirect_uri", this.config.postLogoutRedirectUri);
    return url.toString();
  }

  clearSession() {
    this.store.clearSession();
    this.store.clearTransaction();
  }

  private async refresh(session: OidcSession) {
    try {
      const token = await this.exchangeToken(new URLSearchParams({
        client_id: this.config.clientId,
        grant_type: "refresh_token",
        refresh_token: session.refreshToken ?? ""
      }));
      const refreshed = this.toSession(token, session);
      this.store.writeSession(refreshed);
      return refreshed.accessToken;
    } catch (error) {
      if (!(error instanceof OidcSessionError) || error.terminal) {
        this.store.clearSession();
      }
      throw error;
    }
  }

  private async loadMetadata() {
    if (!this.metadataPromise) {
      this.metadataPromise = this.fetchMetadata().catch((error) => {
        this.metadataPromise = undefined;
        throw error;
      });
    }
    return this.metadataPromise;
  }

  private async fetchMetadata() {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.config.issuer}/.well-known/openid-configuration`, {
        headers: { Accept: "application/json" }
      });
    } catch {
      throw new OidcSessionError("The identity service could not be reached.", { terminal: false });
    }
    if (!response.ok) {
      throw new OidcSessionError("The identity service is temporarily unavailable.", {
        terminal: response.status < 500 && ![408, 429].includes(response.status)
      });
    }
    const result = metadataSchema.safeParse(await readJson(response));
    if (!result.success || result.data.issuer.replace(/\/$/, "") !== this.config.issuer) {
      throw new OidcSessionError("The identity service returned an invalid configuration.");
    }
    return result.data;
  }

  private async exchangeToken(parameters: URLSearchParams) {
    const metadata = await this.loadMetadata();
    let response: Response;
    try {
      response = await this.fetchImpl(metadata.token_endpoint, {
        body: parameters,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        method: "POST"
      });
    } catch {
      throw new OidcSessionError("The identity service could not be reached.", { terminal: false });
    }
    if (!response.ok) {
      throw new OidcSessionError("The identity service rejected the sign-in response.", {
        terminal: await isTerminalTokenRejection(response)
      });
    }
    const result = tokenSchema.safeParse(await readJson(response));
    if (!result.success || result.data.token_type.toLowerCase() !== "bearer") {
      throw new OidcSessionError("The identity service returned an invalid token response.");
    }
    return result.data;
  }

  private toSession(token: z.infer<typeof tokenSchema>, previous?: OidcSession): OidcSession {
    return {
      accessToken: token.access_token,
      expiresAt: this.now() + token.expires_in * 1000,
      refreshToken: token.refresh_token ?? previous?.refreshToken,
      tokenType: token.token_type
    };
  }
}

async function readJson(response: Response) {
  try {
    return await response.json();
  } catch {
    throw new OidcSessionError("The identity service returned unreadable data.", { terminal: false });
  }
}

async function isTerminalTokenRejection(response: Response) {
  if (response.status >= 500 || [408, 429].includes(response.status)) {
    return false;
  }
  try {
    const body = await response.json() as { error?: unknown };
    return typeof body.error === "string" && TERMINAL_OAUTH_ERRORS.has(body.error);
  } catch {
    return false;
  }
}
