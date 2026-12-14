export default {
  content: ["./index.html", "./src/**/*.{vue,js}"],
  theme: {
    extend: {
      colors: {
        nuit: "#0F2A3D",
        craie: "#F5F9FB",
        ciel: { DEFAULT: "#A9D3E8", clair: "#E3F1F8", fonce: "#2A7199" },
        feuille: { DEFAULT: "#4E9A33", fonce: "#376F25", clair: "#E4F2DC" }
      },
      fontFamily: {
        titre: ["'Bricolage Grotesque'", "system-ui", "sans-serif"],
        corps: ["Figtree", "system-ui", "sans-serif"]
      },
      keyframes: {
        flotte: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        derive: { "0%,100%": { transform: "translate(0,0) scale(1)" }, "50%": { transform: "translate(-22px,16px) scale(1.07)" } },
        monte: { from: { opacity: "0", transform: "translateY(28px)" }, to: { opacity: "1", transform: "none" } },
        descend: { from: { opacity: "0", transform: "translateY(-26px)" }, to: { opacity: "1", transform: "none" } },
        pop: { "0%": { opacity: "0", transform: "scale(.5)" }, "70%": { transform: "scale(1.1)" }, "100%": { opacity: "1", transform: "scale(1)" } },
        onde: { "0%": { boxShadow: "0 0 0 0 rgba(78,154,51,.55)" }, "70%,100%": { boxShadow: "0 0 0 16px rgba(78,154,51,0)" } },
        trace: { from: { transform: "scaleY(0)" }, to: { transform: "scaleY(1)" } },
        eclat: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        balance: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-26px)" } }
      },
      animation: {
        flotte: "flotte 6s ease-in-out infinite",
        derive: "derive 14s ease-in-out infinite",
        monte: "monte .8s cubic-bezier(.2,.7,.2,1) both",
        descend: "descend .7s cubic-bezier(.2,.7,.2,1) both",
        pop: "pop .55s cubic-bezier(.2,.8,.3,1.2) both",
        onde: "onde 2.2s ease-out infinite",
        trace: "trace 1s ease-out both",
        eclat: "eclat 1.6s linear infinite",
        balance: "balance 4s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
