import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warm off-white canvas, dark ink text, deep indigo controls.
        canvas: "#FAF7F2",
        ink: "#1C1917",
        inksoft: "#57534E",
        indigo: {
          DEFAULT: "#3730A3",
          deep: "#312E81",
          soft: "#EEF2FF",
        },
        accent: "#C2410C",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(28,25,23,0.08), 0 4px 16px rgba(28,25,23,0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
