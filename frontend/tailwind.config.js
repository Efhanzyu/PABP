/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Manrope", "Segoe UI", "sans-serif"],
      },
      colors: {
        ink: "#2b3f45",
        "ink-deep": "#16313a",
        line: "#b5ccd4",
        paper: "#fcf7ed",
      },
      boxShadow: {
        panel: "0 24px 45px rgba(20, 50, 56, 0.08)",
        card: "0 20px 44px rgba(20, 50, 56, 0.12)",
      },
    },
  },
  plugins: [],
};
