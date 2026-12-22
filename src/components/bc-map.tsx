"use client";

import { starPath } from "@/components/ds";
import { CAMPUSES, type CampusKey } from "@/lib/referentes";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Contornos simplificados por municipio, exportados del diseño en Figma.
const SHAPES: { campus: CampusKey; x: number; y: number; d: string }[] = [
  { campus: "SAN_QUINTIN", x: 97.9, y: 241.2, d: "M0 23L3 32L15 40L20 47L22 68L16 96L24 102L26 97L30 98L29 107L40 114L46 128L46 141L44 147L45 158L41 178L48 180L54 189L55 202L53 212L61 220L66 222L76 235L81 233L92 245L107 252L116 267L131 271L143 277L163 305L174 312L176 323L181 323L188 328L190 333L190 346L194 346L197 352L203 352L214 363L215 373L219 374L222 386L231 393L231 397L237 397L244 401L245 414L253 418L258 429L256 441L246 461L246 464L253 463L254 477L248 479L245 482L246 492L253 496L253 502L422 515L424 505L422 503L421 496L425 485L415 472L415 464L419 458L419 451L415 448L415 443L400 445L386 435L384 414L379 408L374 384L369 383L363 387L357 387L353 382L353 370L347 364L341 364L341 371L333 371L330 364L330 349L333 344L330 335L322 326L320 317L324 314L323 309L307 288L299 284L299 281L286 283L277 303L261 302L245 296L237 289L231 259L212 250L191 186L171 171L168 148L159 135L157 117L149 112L142 114L138 114L138 107L140 104L143 92L136 86L130 75L127 59L119 58L115 64L84 63L86 12L88 7L83 6L80 0L65 1L61 6L43 4L36 7L19 10L17 15L11 16L0 23Z" },
  { campus: "SAN_FELIPE", x: 190.1, y: 134.6, d: "M37 5L0 28L4 40L17 54L18 127L22 157L27 164L36 166L37 180L43 192L50 199L46 220L58 218L66 225L68 242L78 258L79 278L98 292L120 357L140 366L145 396L153 402L168 408L186 408L187 401L193 390L204 386L158 337L153 334L149 337L143 337L135 330L134 312L126 307L124 302L119 299L113 287L112 276L108 274L104 264L108 253L107 246L112 220L110 204L106 196L108 151L107 147L93 136L96 127L87 117L89 91L92 89L96 75L78 77L73 65L68 62L68 45L73 19L68 7L60 0L45 6L37 5Z" },
  { campus: "ENSENADA", x: 26.6, y: 43.2, d: "M1 31L0 42L3 47L14 50L15 61L22 63L25 69L32 71L31 84L24 92L21 92L24 99L24 104L22 107L23 114L19 117L22 119L22 123L28 127L28 131L31 131L39 138L42 149L54 164L60 176L62 189L56 213L64 214L68 220L72 220L80 217L81 213L88 212L89 208L97 205L108 204L115 201L122 201L132 204L136 199L150 197L154 204L159 205L157 261L186 261L189 254L185 249L180 210L179 145L167 131L136 60L138 0L102 18L48 12L1 31Z" },
  { campus: "MEXICALI", x: 163.4, y: 2.9, d: "M4 0L2 29L0 102L24 158L27 160L60 138L88 133L95 139L100 152L96 169L96 194L101 197L104 208L123 206L125 204L127 186L130 176L135 171L135 161L132 153L134 141L130 133L122 132L114 122L114 113L117 105L114 90L117 82L109 73L109 68L120 58L121 49L126 42L127 35L143 36L147 23L147 15L152 14L160 0L4 0Z" },
  { campus: "TECATE", x: 51.8, y: 2.9, d: "M0 0L4 6L4 13L6 13L9 19L10 34L4 37L4 44L13 48L14 55L28 51L76 58L113 38L116 0L0 0Z" },
  { campus: "PLAYAS_DE_ROSARITO", x: 5, y: 20.9, d: "M0 1L6 22L17 27L20 32L23 53L50 42L35 24L17 20L20 14L17 13L17 9L14 6L13 3L4 0L0 1Z" },
  { campus: "TIJUANA", x: 2.9, y: 2.9, d: "M0 0L1 18L11 19L17 22L21 32L19 38L35 40L53 58L62 56L60 46L53 44L53 38L60 33L56 14L53 13L53 7L48 0L0 0Z" },
  { campus: "ENSENADA", x: 172.1, y: 512.6, d: "M263 0L259 19L269 32L269 37L277 41L283 53L294 62L301 74L317 87L318 79L312 76L310 68L312 42L289 40L286 36L286 30L289 24L284 14L273 1L263 0Z M23 161L19 162L16 171L18 182L0 201L10 202L14 211L21 210L22 202L27 197L27 171L23 161Z" },
];

const POINTS: Record<CampusKey, [number, number]> = {
  TIJUANA: [30, 18], TECATE: [112, 28], MEXICALI: [235, 82], PLAYAS_DE_ROSARITO: [28, 62],
  ENSENADA: [118, 178], SAN_FELIPE: [253, 286], SAN_QUINTIN: [264, 470],
};
const LINE: CampusKey[] = ["TIJUANA", "TECATE", "MEXICALI", "ENSENADA", "SAN_FELIPE", "SAN_QUINTIN"];

export function BcMap({
  dark = false, counts, selected, onSelect, className,
}: {
  dark?: boolean;
  counts: Record<CampusKey, number>;
  selected?: CampusKey | null;
  onSelect?: (campus: CampusKey) => void;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <svg viewBox="-24 -8 575 784" role="img" aria-label={t("site.map.svgLabel")} className={className}>
      {SHAPES.map((s, i) => {
        const on = selected === s.campus;
        return (
          <path
            key={i}
            d={s.d}
            transform={`translate(${s.x} ${s.y})`}
            strokeWidth={2}
            strokeLinejoin="round"
            onClick={onSelect && (() => onSelect(s.campus))}
            className={cn(
              "transition-colors",
              onSelect && "cursor-pointer",
              dark ? "fill-strong-purple stroke-dark-purple" : "stroke-cream",
              !dark && (on ? "fill-strong-purple" : "fill-lilac hover:fill-[#e0bfff]")
            )}
          />
        );
      })}
      {dark && (
        <polyline points={LINE.map((c) => POINTS[c].join(",")).join(" ")} fill="none" strokeWidth={2.5} strokeLinejoin="round" className="stroke-light-pink" />
      )}
      {CAMPUSES.map((c) => {
        const [x, y] = POINTS[c];
        const n = counts[c];
        if (dark) {
          if (c === "PLAYAS_DE_ROSARITO") return null;
          return (
            <g key={c}>
              <path d={starPath(x, y, n ? 24 : 17)} className={cn("star-twinkle", n ? "fill-hot-pink" : "fill-cream")} style={{ animationDelay: `${(x % 7) * 0.4}s` }} />
              <text x={x + 24} y={y + (c === "TIJUANA" ? -4 : 24)} className="fill-cream text-[19px] font-semibold">{t(`site.campus.${c}`)}</text>
            </g>
          );
        }
        if (!n) return null;
        return (
          <g key={c} className="pointer-events-none">
            <circle cx={x} cy={y} r={18} strokeWidth={3} className="fill-white stroke-strong-purple" />
            <text x={x} y={y + 6.5} textAnchor="middle" className="fill-strong-purple text-[18px] font-bold">{n}</text>
          </g>
        );
      })}
    </svg>
  );
}
