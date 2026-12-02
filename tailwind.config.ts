import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#090A0F",
        },
        surface: {
          DEFAULT: "#11131A",
          raised: "#151823",
        },
        line: {
          DEFAULT: "#1E2230",
          hover: "#2E344B",
        },
        ink: {
          DEFAULT: "#F3F4F6",
          muted: "#9CA3AF",
          faint: "#6B7280",
        },
        emerald: {
          accent: "#00E599",
        },
        cyan: {
          accent: "#38BDF8",
        },
        amber: {
          accent: "#F59E0B",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: [
          "var(--font-jetbrains-mono)",
          "JetBrains Mono",
          "ui-monospace",
          "monospace",
        ],
      },
      backgroundImage: {
        "dot-grid":
          "radial-gradient(circle at 1px 1px, rgba(46,52,75,0.55) 1px, transparent 0)",
        "ambient-glow":
          "radial-gradient(60% 55% at 50% 0%, rgba(0,229,153,0.10) 0%, rgba(56,189,248,0.06) 35%, transparent 70%)",
      },
      backgroundSize: {
        dots: "24px 24px",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(0,229,153,0.25), 0 0 32px -6px rgba(0,229,153,0.35)",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        "slide-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "slide-in": "slide-in 0.28s cubic-bezier(0.22,1,0.36,1)",
        "fade-in": "fade-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;