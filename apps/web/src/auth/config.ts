export type OidcConfig = {
  issuer: string;
  clientId: string;
  redirectUri: string;
  postLogoutRedirectUri: string;
  scopes: string;
};

function withoutTrailingSlash(value: string) {
  return value.replace(/\/$/, "");
}

export function createOidcConfig(origin = window.location.origin): OidcConfig {
  const issuer = import.meta.env.VITE_OIDC_ISSUER_URL || "http://localhost:8082/realms/night-owl";
  return {
    issuer: withoutTrailingSlash(issuer),
    clientId: import.meta.env.VITE_OIDC_CLIENT_ID || "night-owl-web",
    redirectUri: `${origin}/auth/callback`,
    postLogoutRedirectUri: `${origin}/login`,
    scopes: "openid profile email"
  };
}
