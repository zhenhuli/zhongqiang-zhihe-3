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
        primary: "#FF6B35",
        secondary: "#2EC4B6",
        background: "#F7F9FA",
        text: "#1A1A2E",
        textLight: "#6B7280",
        border: "#E5E7EB",
      },
    },
  },
  plugins: [],
};
export default config;
