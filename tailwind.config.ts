import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warm off-white canvas, dark ink text, deep indigo controls.
        canvas: "#F7F8FC",
        ink: "#171B35",
        inksoft: "#5D6478",
        indigo: {
          DEFAULT: "#5145CD",
          deep: "#3D32A8",
          soft: "#EEF2FF",
        },
        accent: "#C2410C",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 5px rgba(30,35,70,0.02), 0 12px 32px rgba(30,35,70,0.04)",
      },
    },
  },
  plugins: [],
};
export default config;
