import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(214 24% 88%)",
        input: "hsl(214 24% 88%)",
        ring: "hsl(38 92% 51%)",
        background: "hsl(204 33% 97%)",
        foreground: "hsl(215 29% 15%)",
        card: "hsl(0 0% 100%)",
        muted: "hsl(210 22% 94%)",
        "muted-foreground": "hsl(216 13% 42%)",
        primary: "hsl(187 77% 29%)",
        "primary-foreground": "hsl(0 0% 100%)",
        accent: "hsl(38 92% 51%)",
        "accent-foreground": "hsl(215 29% 15%)",
        success: "hsl(153 70% 24%)",
        "success-muted": "hsl(149 70% 94%)",
        "success-foreground": "hsl(0 0% 100%)",
        warning: "hsl(31 95% 28%)",
        "warning-muted": "hsl(43 96% 92%)",
        "warning-foreground": "hsl(0 0% 100%)",
        danger: "hsl(351 67% 48%)",
        "danger-muted": "hsl(352 86% 96%)",
        "danger-foreground": "hsl(0 0% 100%)",
        info: "hsl(199 89% 31%)",
        "info-muted": "hsl(196 83% 94%)",
        "info-foreground": "hsl(0 0% 100%)"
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
      boxShadow: {
        soft: "0 12px 34px rgb(31 41 55 / 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
