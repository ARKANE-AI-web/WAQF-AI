import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "waqf-sand": "#F4F1EA",
        "waqf-olive": "#1A2F24",
        "waqf-green": "#2A4A3B",
        "waqf-gold": "#CBA052",
        "waqf-text-dark": "#1C1C1C",
      },
      backgroundImage: {
        "islamic-pattern":
          "radial-gradient(circle at 1px 1px, rgba(203,160,82,0.14) 1px, transparent 0)",
      },
      backgroundSize: {
        pattern: "28px 28px",
      },
    },
  },
};

export default config;
