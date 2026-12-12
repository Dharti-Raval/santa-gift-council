import type { Config } from "tailwindcss";
// Design tokens: deep green base, cream surfaces, red + gold accents.
export default { content: ["./app/**/*.tsx"], theme: { extend: {
  colors: { pine: "#0f3d2e", pine2: "#14503c", cream: "#fbf3e0", cocoa: "#3b2a20", berry: "#b3261e", gold: "#d9a441" },
  fontFamily: { display: ["Georgia", "Cambria", "serif"] } } }, plugins: [] } satisfies Config;
