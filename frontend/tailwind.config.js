export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { bg: "#080A0F", bg2: "#11151D", gold: "#D4AF37", gold2: "#F2D27A", ink: "#F5F5F5", mute: "#A0A5B0", ok: "#16C784", bad: "#EA3943" },
    fontFamily: { ar: ['"IBM Plex Sans Arabic"', "sans-serif"], en: ["Inter", "sans-serif"], num: ["ui-monospace", "monospace"] },
  } },
};
