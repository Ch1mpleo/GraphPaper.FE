import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- GraphPaper Design System ---
        bg: {
          base: "#070A12",
          surface: "#0B1020",
          elevated: "#111A33",
          overlay: "#0D1428",
        },
        border: {
          DEFAULT: "#1E2A4A",
          bright: "#2D3F6E",
          glow: "#22D3EE40",
        },
        txt: {
          primary: "#EAF0FF",
          muted: "#A9B4D0",
          faint: "#5A6888",
        },
        // Accents
        cyan: {
          DEFAULT: "#22D3EE",
          dim: "#22D3EE22",
          bright: "#67E8F9",
        },
        violet: {
          DEFAULT: "#A78BFA",
          dim: "#A78BFA22",
          bright: "#C4B5FD",
        },
        lime: {
          DEFAULT: "#A3E635",
          dim: "#A3E63522",
          bright: "#BEF264",
        },
        danger: {
          DEFAULT: "#FB7185",
          dim: "#FB718522",
        },
        warning: {
          DEFAULT: "#FBBF24",
          dim: "#FBBF2422",
        },
        success: {
          DEFAULT: "#34D399",
          dim: "#34D39922",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        glow: "0 0 20px rgba(34,211,238,0.15)",
        "glow-violet": "0 0 20px rgba(167,139,250,0.15)",
        card: "0 4px 24px rgba(0,0,0,0.5)",
        panel: "0 8px 48px rgba(0,0,0,0.7), 0 0 1px rgba(34,211,238,0.1)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in-right": "slideInRight 0.3s ease-out",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(ellipse at center, rgba(34,211,238,0.05) 0%, transparent 70%)",
        "hero-gradient":
          "linear-gradient(135deg, #070A12 0%, #0B1020 50%, #070A12 100%)",
      },
      backgroundSize: {
        "grid-40": "40px 40px",
      },
    },
  },
  plugins: [],
};

export default config;
