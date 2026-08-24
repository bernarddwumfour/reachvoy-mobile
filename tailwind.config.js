/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#059669", dark: "#047857" },
        canvas: { DEFAULT: "#f8faf9", dark: "#090d0b" },
        surface: { DEFAULT: "#ffffff", dark: "#141a17" },
        ink: { DEFAULT: "#17201c", dark: "#f4f7f5" },
        muted: { DEFAULT: "#68746e", dark: "#9aa69f" },
        line: { DEFAULT: "#e0e7e3", dark: "#2b3530" },
      },
      fontFamily: {
        body: ["Manrope_400Regular"],
        "body-medium": ["Manrope_500Medium"],
        "body-semibold": ["Manrope_600SemiBold"],
        "body-bold": ["Manrope_700Bold"],
        heading: ["SpaceGrotesk_700Bold"],
      },
    },
  },
  plugins: [],
};
