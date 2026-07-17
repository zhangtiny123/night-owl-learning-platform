import { describe, expect, it } from "vitest";
import { MemoryStorage } from "../test/memoryStorage";
import { safeReturnPath, SessionStore } from "./session";

describe("SessionStore", () => {
  it("retains a valid renewable session across store instances", () => {
    const storage = new MemoryStorage();
    const session = {
      accessToken: "access",
      expiresAt: Date.now() + 60_000,
      refreshToken: "refresh",
      tokenType: "Bearer"
    };
    new SessionStore(storage).writeSession(session);

    expect(new SessionStore(storage).readSession()).toEqual(session);
  });

  it("discards corrupt browser session data", () => {
    const storage = new MemoryStorage();
    storage.setItem("night-owl.oidc.session.v1", JSON.stringify({ accessToken: 123 }));

    expect(new SessionStore(storage).readSession()).toBeNull();
    expect(storage.length).toBe(0);
  });
});

describe("safeReturnPath", () => {
  it.each(["https://attacker.test", "//attacker.test", "\\attacker.test", ""])(
    "rejects unsafe return path %s",
    (value) => expect(safeReturnPath(value)).toBe("/student")
  );

  it("preserves a same-origin route, query, and fragment", () => {
    expect(safeReturnPath("/student?view=active#progress")).toBe("/student?view=active#progress");
  });
});
