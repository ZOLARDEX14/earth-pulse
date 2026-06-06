import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#080c14",
        foreground: "#f3f4f6",
        cardBg: "rgba(13, 20, 35, 0.75)",
        cardBorder: "rgba(255, 255, 255, 0.08)",
        brandCyan: "#06b6d4",
        brandGreen: "#10b981",
        brandRed: "#ef4444",
        brandOrange: "#f97316",
        brandAmber: "#f59e0b",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      boxShadow: {
        glow: "0 0 15px rgba(6, 182, 212, 0.35)",
        glowRed: "0 0 15px rgba(239, 68, 68, 0.35)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
      animation: {
        pulseFast: "pulse 1.2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        slideIn: "slideIn 0.3s cubic-bezier(0.23, 1, 0.32, 1) forwards",
      },
      keyframes: {
        slideIn: {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
