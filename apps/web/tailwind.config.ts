import type { Config } from "tailwindcss";
import { cssColorVariableNames, designSystemTokens } from "./src/design-system/tokens";

const hslVar = (tokenName: keyof typeof cssColorVariableNames) => `hsl(var(${cssColorVariableNames[tokenName]}))`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: hslVar("border"),
        input: hslVar("input"),
        ring: hslVar("ring"),
        background: hslVar("background"),
        foreground: hslVar("foreground"),
        card: hslVar("card"),
        muted: hslVar("muted"),
        "muted-foreground": hslVar("mutedForeground"),
        primary: hslVar("primary"),
        "primary-foreground": hslVar("primaryForeground"),
        accent: hslVar("accent"),
        "accent-foreground": hslVar("accentForeground"),
        success: hslVar("success"),
        "success-muted": hslVar("successMuted"),
        "success-foreground": hslVar("successForeground"),
        warning: hslVar("warning"),
        "warning-muted": hslVar("warningMuted"),
        "warning-foreground": hslVar("warningForeground"),
        danger: hslVar("danger"),
        "danger-muted": hslVar("dangerMuted"),
        "danger-foreground": hslVar("dangerForeground"),
        info: hslVar("info"),
        "info-muted": hslVar("infoMuted"),
        "info-foreground": hslVar("infoForeground")
      },
      fontSize: designSystemTokens.fontSize,
      spacing: designSystemTokens.spacing,
      borderRadius: designSystemTokens.radius,
      boxShadow: {
        soft: designSystemTokens.shadow.soft
      }
    }
  },
  plugins: []
} satisfies Config;
