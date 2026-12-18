import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#163038",
          100: "#24444f",
          200: "#3f616d",
          300: "#5d7f8b",
          400: "#7d99a3",
          500: "#8aa6b0",
          600: "#cfe1e4",
          700: "#dfeef0",
          800: "#e9f6f6",
          900: "#f1faf9",
          950: "#f6fdfc",
        },
        accent: {
          50: "#effaf7",
          100: "#17786d",
          200: "#0f766e",
          300: "#11897c",
          400: "#0da593",
          500: "#14b8a6",
          600: "#0d9d8d",
          700: "#0b8273",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          '"Noto Sans"',
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 10px 30px -18px rgba(23, 74, 80, 0.28)",
        "card-hover": "0 18px 40px -16px rgba(23, 74, 80, 0.35)",
        glow: "0 6px 20px -6px rgba(20, 184, 166, 0.45)",
        icon: "0 6px 16px -8px rgba(23, 74, 80, 0.35)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 180ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
