/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Orbitron", "system-ui", "sans-serif"],
        body: ["Barlow", "system-ui", "sans-serif"],
      },
      colors: {
        night: "#05060f",
        cyan: { neon: "#00f0ff" },
        pink: { neon: "#ff2bd6" },
        lime: { neon: "#45f882" },
        amber: { neon: "#ffb020" },
        violet: { neon: "#9d5cff" },
      },
      keyframes: {
        flicker: { "0%,19%,21%,23%,25%,54%,56%,100%": { opacity: 1 }, "20%,24%,55%": { opacity: 0.4 } },
        glitch: { "0%,100%": { transform: "translate(0)" }, "20%": { transform: "translate(-2px,1px)" }, "40%": { transform: "translate(2px,-1px)" }, "60%": { transform: "translate(-1px,-1px)" } },
        fadeUp: { "0%": { opacity: 0, transform: "translateY(12px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
      },
      animation: { flicker: "flicker 4s infinite", glitch: "glitch .3s steps(2) 3", fadeUp: "fadeUp .35s ease-out both" },
    },
  },
  plugins: [],
};
