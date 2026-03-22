/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        cinescope: {
          bg: "#0a0a0a",
          card: "#121212",
          border: "#27272A",
          text: "#ffffff",
          muted: "#A1A1AA",
          amber: "#F59E0B"
        }
      },
      fontFamily: {
        display: ["DMSerifDisplay_400Regular"],
        body: ["Manrope_400Regular"],
        mono: ["JetBrainsMono_400Regular"]
      }
    }
  },
  plugins: []
};
