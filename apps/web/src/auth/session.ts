import { z } from "zod";

const SESSION_KEY = "night-owl.oidc.session.v1";
const TRANSACTION_KEY = "night-owl.oidc.transaction.v1";

const sessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1).optional(),
  tokenType: z.string().min(1),
  expiresAt: z.number().int().positive()
}).strict();

const transactionSchema = z.object({
  state: z.string().min(1),
  verifier: z.string().min(43),
  returnTo: z.string().min(1),
  createdAt: z.number().int().positive()
}).strict();

export type OidcSession = z.infer<typeof sessionSchema>;
export type OidcTransaction = z.infer<typeof transactionSchema>;

export class SessionStore {
  constructor(private readonly storage: Storage = window.sessionStorage) {}

  readSession(): OidcSession | null {
    return this.read(SESSION_KEY, sessionSchema);
  }

  writeSession(session: OidcSession) {
    this.storage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  clearSession() {
    this.storage.removeItem(SESSION_KEY);
  }

  readTransaction(): OidcTransaction | null {
    return this.read(TRANSACTION_KEY, transactionSchema);
  }

  writeTransaction(transaction: OidcTransaction) {
    this.storage.setItem(TRANSACTION_KEY, JSON.stringify(transaction));
  }

  clearTransaction() {
    this.storage.removeItem(TRANSACTION_KEY);
  }

  private read<T>(key: string, schema: z.ZodType<T>): T | null {
    const serialized = this.storage.getItem(key);
    if (!serialized) {
      return null;
    }
    try {
      const result = schema.safeParse(JSON.parse(serialized));
      if (result.success) {
        return result.data;
      }
    } catch {
      // Corrupt browser state is discarded below.
    }
    this.storage.removeItem(key);
    return null;
  }
}

export function safeReturnPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/student";
  }
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : "/student";
  } catch {
    return "/student";
  }
}
