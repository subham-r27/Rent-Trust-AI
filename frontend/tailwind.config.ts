import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #5b8cff 0%, #9f6bff 45%, #38f2c6 100%)"
      },
      boxShadow: {
        glass: "0 8px 40px rgba(19,24,58,0.2)"
      }
    }
  },
  plugins: []
};

export default config;
