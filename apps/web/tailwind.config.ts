import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(214 24% 88%)",
        background: "hsl(204 33% 97%)",
        foreground: "hsl(215 29% 15%)",
        muted: "hsl(210 22% 94%)",
        "muted-foreground": "hsl(216 13% 42%)",
        primary: "hsl(187 77% 29%)",
        "primary-foreground": "hsl(0 0% 100%)",
        accent: "hsl(38 92% 51%)",
        success: "hsl(153 70% 24%)",
        warning: "hsl(31 95% 28%)",
        danger: "hsl(351 67% 48%)"
      },
      boxShadow: {
        soft: "0 12px 34px rgb(31 41 55 / 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
