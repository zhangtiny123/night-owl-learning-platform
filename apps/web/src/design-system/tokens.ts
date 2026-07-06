export const designSystemTokens = {
  color: {
    border: "214 24% 88%",
    input: "214 24% 88%",
    ring: "38 92% 51%",
    background: "204 33% 97%",
    foreground: "215 29% 15%",
    card: "0 0% 100%",
    muted: "210 22% 94%",
    mutedForeground: "216 13% 42%",
    primary: "187 77% 29%",
    primaryForeground: "0 0% 100%",
    accent: "38 92% 51%",
    accentForeground: "215 29% 15%",
    success: "153 70% 24%",
    successMuted: "149 70% 94%",
    successForeground: "0 0% 100%",
    warning: "31 95% 28%",
    warningMuted: "43 96% 92%",
    warningForeground: "0 0% 100%",
    danger: "351 67% 48%",
    dangerMuted: "352 86% 96%",
    dangerForeground: "0 0% 100%",
    info: "199 89% 31%",
    infoMuted: "196 83% 94%",
    infoForeground: "0 0% 100%"
  },
  fontSize: {
    xs: ["0.75rem", { lineHeight: "1rem" }],
    sm: ["0.875rem", { lineHeight: "1.25rem" }],
    base: ["1rem", { lineHeight: "1.5rem" }],
    lg: ["1.125rem", { lineHeight: "1.75rem" }],
    xl: ["1.25rem", { lineHeight: "1.75rem" }],
    "2xl": ["1.5rem", { lineHeight: "2rem" }],
    "3xl": ["1.875rem", { lineHeight: "2.25rem" }]
  },
  spacing: {
    18: "4.5rem"
  },
  radius: {
    sm: "0.125rem",
    md: "0.375rem",
    lg: "0.5rem"
  },
  shadow: {
    soft: "0 12px 34px rgb(31 41 55 / 0.08)"
  }
} as const;

export const semanticToneTokens = {
  neutral: {
    background: "muted",
    foreground: "mutedForeground"
  },
  success: {
    background: "successMuted",
    foreground: "success"
  },
  warning: {
    background: "warningMuted",
    foreground: "warning"
  },
  danger: {
    background: "dangerMuted",
    foreground: "danger"
  },
  info: {
    background: "infoMuted",
    foreground: "info"
  }
} as const;

export const cssColorVariableNames = {
  border: "--color-border",
  input: "--color-input",
  ring: "--color-ring",
  background: "--color-background",
  foreground: "--color-foreground",
  card: "--color-card",
  muted: "--color-muted",
  mutedForeground: "--color-muted-foreground",
  primary: "--color-primary",
  primaryForeground: "--color-primary-foreground",
  accent: "--color-accent",
  accentForeground: "--color-accent-foreground",
  success: "--color-success",
  successMuted: "--color-success-muted",
  successForeground: "--color-success-foreground",
  warning: "--color-warning",
  warningMuted: "--color-warning-muted",
  warningForeground: "--color-warning-foreground",
  danger: "--color-danger",
  dangerMuted: "--color-danger-muted",
  dangerForeground: "--color-danger-foreground",
  info: "--color-info",
  infoMuted: "--color-info-muted",
  infoForeground: "--color-info-foreground"
} as const;

export type DesignSystemColorToken = keyof typeof designSystemTokens.color;
export type SemanticToneToken = keyof typeof semanticToneTokens;
