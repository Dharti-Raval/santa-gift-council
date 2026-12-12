import type { GiftResult } from "@/lib/schema";
export type ElfName = GiftResult["recommendations"][number]["elf"];

/** Per-elf identity: name, philosophy, colors. Illustrations are inline SVG (no image assets). */
export const ELF: Record<ElfName, { name: string; tag: string; hat: string; band: string; bubble: string }> = {
  Practical: { name: "Pip", tag: "Every coin must earn its keep", hat: "#1d6fa5", band: "bg-sky-100", bubble: "bg-sky-50 border-sky-300" },
  Sentimental: { name: "Rosie", tag: "A gift is a memory in advance", hat: "#c2415b", band: "bg-rose-100", bubble: "bg-rose-50 border-rose-300" },
  Chaotic: { name: "Jinx", tag: "Ordinary, plus one surprise", hat: "#d98e04", band: "bg-amber-100", bubble: "bg-amber-50 border-amber-300" },
};

export function ElfArt({ elf, size = 64 }: { elf: ElfName; size?: number }) {
  const hat = ELF[elf].hat, skin = "#f4cfa8";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={`${ELF[elf].name} the ${elf} elf`}>
      <path d="M11 38 L1 29 L14 31Z M53 38 L63 29 L50 31Z" fill={skin} />
      <circle cx="32" cy="38" r="18" fill={skin} />
      <g transform={elf === "Chaotic" ? "rotate(14 32 30)" : undefined}>
        <path d="M14 28 Q30 -2 50 28Z" fill={hat} />
        <rect x="12" y="26" width="40" height="7" rx="3.5" fill="#fff" />
        <circle cx={elf === "Chaotic" ? 47 : 32} cy={elf === "Chaotic" ? 14 : 8} r="4.5" fill={elf === "Chaotic" ? "#ffd34d" : "#fff"} />
        {elf === "Sentimental" && <path d="M32 21 c-4-5-9 1-4 5 l4 3 4-3 c5-4 0-10-4-5Z" fill="#fff" />}
      </g>
      <circle cx="25" cy="40" r="2.2" fill="#2b1d16" /><circle cx="39" cy="40" r="2.2" fill="#2b1d16" />
      {elf === "Practical" && <g fill="none" stroke="#2b1d16" strokeWidth="1.5"><rect x="20" y="36" width="10" height="8" rx="2" /><rect x="34" y="36" width="10" height="8" rx="2" /><path d="M30 40h4" /></g>}
      {elf === "Sentimental" && <g fill="#f08a9b" opacity=".7"><circle cx="21" cy="47" r="3" /><circle cx="43" cy="47" r="3" /></g>}
      {elf === "Chaotic" && <path d="M34 34 l8-3" stroke="#2b1d16" strokeWidth="2" strokeLinecap="round" />}
      <path d={elf === "Practical" ? "M27 51h10" : elf === "Chaotic" ? "M24 48 Q32 58 40 47Z" : "M26 48 Q32 55 38 48"} fill={elf === "Chaotic" ? "#8b1a1a" : "none"} stroke="#2b1d16" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function SantaArt({ size = 80 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Santa">
      <path d="M12 38 Q12 60 32 62 Q52 60 52 38Z" fill="#fff" />
      <circle cx="32" cy="36" r="15" fill="#f4cfa8" />
      <path d="M17 38 Q20 56 32 56 Q44 56 47 38 Q40 44 32 44 Q24 44 17 38Z" fill="#fff" />
      <path d="M13 30 Q32 -6 51 30Z" fill="#b3261e" /><rect x="11" y="27" width="42" height="8" rx="4" fill="#fff" /><circle cx="52" cy="14" r="5" fill="#fff" />
      <circle cx="26" cy="35" r="2" fill="#2b1d16" /><circle cx="38" cy="35" r="2" fill="#2b1d16" />
      <circle cx="32" cy="40" r="3" fill="#e9967a" /><path d="M28 47 Q32 50 36 47" stroke="#b3261e" strokeWidth="2" fill="none" />
    </svg>
  );
}
