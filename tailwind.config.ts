import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Midnight surfaces, cool typography, and electric blue actions.
        canvas: "#080D15",
        surface: "#101925",
        raised: "#172333",
        line: "#29384C",
        ink: "#F1F5FC",
        inksoft: "#A5B3C7",
        indigo: {
          DEFAULT: "#2563EB",
          deep: "#1D4ED8",
          soft: "#142947",
        },
        accent: "#C2410C",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 0 rgba(148,190,255,0.04), 0 16px 40px rgba(0,0,0,0.2)",
      },
    },
  },
  plugins: [],
};
export default config;
