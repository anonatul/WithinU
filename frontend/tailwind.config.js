module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Catpuccin Mocha palette
        mocha: {
          rosewater: "#f5e0dc",
          flamingo: "#f2cdcd",
          pink: "#f5c2e7",
          mauve: "#cba6f7",
          red: "#f38ba8",
          maroon: "#eba0ac",
          peach: "#fab387",
          yellow: "#f9e2af",
          green: "#a6e3a1",
          teal: "#94e2d5",
          sky: "#89dceb",
          sapphire: "#74c7ec",
          blue: "#89b4fa",
          lavender: "#b4befe",
          text: "#cdd6f4",
          subtext1: "#bac2de",
          subtext0: "#a6adc8",
          overlay2: "#6c7086",
          overlay1: "#54576d",
          overlay0: "#45475a",
          surface2: "#313244",
          surface1: "#282c34",
          surface0: "#1e1e2e",
          base: "#1e1e2e",
          mantle: "#181825",
          crust: "#11111b",
        },
        charcoal: "#0F0F0F",
        glass: "rgba(255,255,255,0.05)",
      },
      fontFamily: {
        sans: ["Outfit", "Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        glass: "0 4px 32px 0 rgba(0,0,0,0.12)",
      },
      backdropBlur: {
        sm: '4px',
        md: '8px',
      },
    },
  },
  plugins: [],
}