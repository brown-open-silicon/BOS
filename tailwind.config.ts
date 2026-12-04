import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brown: {
          red: "#C00404",
        },
        // brown's official palette: red, brown, yellow, gray
        // these flip in dark mode (see globals.css)
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        bear: "rgb(var(--c-bear) / <alpha-value>)",
        paper: "rgb(var(--c-paper) / <alpha-value>)",
        card: "rgb(var(--c-card) / <alpha-value>)",
        gold: "#FFC72C",
        slate: "#98A4AE",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        DEFAULT: "2px",
        md: "3px",
        lg: "3px",
        xl: "4px",
        "2xl": "4px",
        "3xl": "6px",
      },
      backgroundImage: {
        "grid-pattern": 
          "linear-gradient(to right, rgba(42, 30, 23, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(42, 30, 23, 0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "50px 50px",
      },
    },
  },
  plugins: [],
};

export default config;
