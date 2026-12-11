import { useId } from "react";
import type { Palette, Category } from "@/lib/types";

/*
 * Hand-drawn SVG "photography" for the store. Every piece is rendered from its
 * palette (body / border / zari / motif), so new products added in the admin
 * panel get artwork automatically. Swap any of these for <img> once you have photos.
 */

const SKINS = ["#9a5f43", "#b87a56", "#7d4a33", "#c58d68", "#8f5638"];

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  if (amt < 0) {
    r = Math.round(r * (1 + amt));
    g = Math.round(g * (1 + amt));
    b = Math.round(b * (1 + amt));
  } else {
    r = Math.round(r + (255 - r) * amt);
    g = Math.round(g + (255 - g) * amt);
    b = Math.round(b + (255 - b) * amt);
  }
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function Motif({ palette, id, scale = 1 }: { palette: Palette; id: string; scale?: number }) {
  const { body, zari, border, motif } = palette;
  const s = 22 * scale;
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
      <rect width={s} height={s} fill={body} />
      {motif === "butta" && (
        <g fill={zari}>
          <path d={`M${s / 2} ${s * 0.28} l${s * 0.09} ${s * 0.16} l-${s * 0.09} ${s * 0.16} l-${s * 0.09} -${s * 0.16}z`} />
          <circle cx={0} cy={0} r={s * 0.05} />
          <circle cx={s} cy={s} r={s * 0.05} />
          <circle cx={0} cy={s} r={s * 0.05} />
          <circle cx={s} cy={0} r={s * 0.05} />
        </g>
      )}
      {motif === "temple" && (
        <g fill={zari} opacity={0.9}>
          <circle cx={s / 2} cy={s / 2} r={s * 0.07} />
        </g>
      )}
      {motif === "check" && (
        <g>
          <rect x={0} y={s * 0.42} width={s} height={s * 0.16} fill={border} opacity={0.85} />
          <rect x={s * 0.42} y={0} width={s * 0.16} height={s} fill={border} opacity={0.7} />
          <rect x={0} y={s * 0.48} width={s} height={s * 0.04} fill={zari} />
          <rect x={s * 0.48} y={0} width={s * 0.04} height={s} fill={zari} />
        </g>
      )}
      {motif === "stripe" && (
        <g fill={zari}>
          <rect x={s * 0.2} width={s * 0.05} height={s} />
          <rect x={s * 0.7} width={s * 0.12} height={s} opacity={0.8} />
        </g>
      )}
      {motif === "paisley" && (
        <path
          fill={zari}
          opacity={0.85}
          d={`M${s * 0.5} ${s * 0.2} c${s * 0.25} 0 ${s * 0.3} ${s * 0.35} ${s * 0.05} ${s * 0.55} c-${s * 0.12} ${s * 0.1} -${s * 0.28} ${s * 0.02} -${s * 0.22} -${s * 0.14} c${s * 0.04} -${s * 0.1} ${s * 0.18} -${s * 0.08} ${s * 0.16} -${s * 0.2} c-${s * 0.02} -${s * 0.1} -${s * 0.1} -${s * 0.12} ${s * 0.01} -${s * 0.21}z`}
        />
      )}
    </pattern>
  );
}

function BorderPattern({ palette, id }: { palette: Palette; id: string }) {
  const { border, zari } = palette;
  return (
    <pattern id={id} width={16} height={22} patternUnits="userSpaceOnUse">
      <rect width={16} height={22} fill={border} />
      <rect y={2} width={16} height={1.4} fill={zari} />
      <rect y={18.6} width={16} height={1.4} fill={zari} />
      {/* temple spires */}
      <path d="M0 16 L4 8 L8 16 L12 8 L16 16" fill="none" stroke={zari} strokeWidth={1.3} />
      <circle cx={4} cy={6} r={1} fill={zari} />
      <circle cx={12} cy={6} r={1} fill={zari} />
    </pattern>
  );
}

function Sheen({ id, angle = 0 }: { id: string; angle?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0" gradientTransform={`rotate(${angle} .5 .5)`}>
      <stop offset="0" stopColor="#000" stopOpacity="0.28" />
      <stop offset="0.35" stopColor="#fff" stopOpacity="0.0" />
      <stop offset="0.5" stopColor="#fff" stopOpacity="0.22" />
      <stop offset="0.62" stopColor="#fff" stopOpacity="0.0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.3" />
    </linearGradient>
  );
}

/* ── Draped figure ─────────────────────────────────────────────────────── */

export function Figure({
  palette,
  seed = 0,
  blouse,
  className,
  pose = 0,
  halfSaree = false,
  box,
}: {
  palette: Palette;
  seed?: number;
  blouse?: string;
  className?: string;
  pose?: 0 | 1 | 2;
  halfSaree?: boolean;
  box?: { x: number; y: number; w: number };
}) {
  const uid = useId().replace(/:/g, "");
  const skin = SKINS[Math.abs(seed) % SKINS.length];
  const skinDark = shade(skin, -0.25);
  const blouseColor = blouse ?? palette.border;
  const hair = "#1b1210";
  const bodyId = `b${uid}`,
    pId = `p${uid}`,
    brId = `br${uid}`,
    shId = `sh${uid}`,
    pallu: Palette = { ...palette, body: palette.border, border: palette.body };
  const flip = pose === 1;
  const sway = pose === 2 ? "skewX(-4) translate(14 0)" : "";
  return (
    <svg
      viewBox="0 0 200 420"
      className={className}
      aria-hidden="true"
      {...(box ? { x: box.x, y: box.y, width: box.w, height: box.w * 2.1 } : {})}
    >
      <defs>
        <Motif palette={palette} id={bodyId} />
        <Motif palette={pallu} id={pId} scale={0.8} />
        <BorderPattern palette={palette} id={brId} />
        <Sheen id={shId} />
      </defs>
      <ellipse cx="100" cy="408" rx="70" ry="7" fill="#000" opacity="0.12" />
      <g transform={`${flip ? "translate(200 0) scale(-1 1)" : ""} ${sway}`}>
        {/* skirt */}
        <path d="M72 165 L128 165 Q142 262 160 400 L40 400 Q58 262 72 165Z" fill={`url(#${bodyId})`} />
        {/* pleats */}
        <path d="M100 168 L122 168 L134 400 L92 400Z" fill={`url(#${bodyId})`} />
        <g stroke={shade(palette.body, -0.35)} strokeWidth="1" opacity="0.55">
          <path d="M104 170 L98 398" />
          <path d="M110 170 L108 398" />
          <path d="M116 170 L119 398" />
          <path d="M121 170 L129 398" />
        </g>
        {/* hem border */}
        <path d="M43 374 L157 374 L160 400 L40 400Z" fill={`url(#${brId})`} />
        <path d="M40 400 L160 400" stroke={palette.zari} strokeWidth="2" />
        <path d="M72 165 L128 165 Q142 262 160 400 L40 400 Q58 262 72 165Z" fill={`url(#${shId})`} />
        {/* feet */}
        <ellipse cx="88" cy="403" rx="9" ry="3.5" fill={skinDark} />
        <ellipse cx="112" cy="403" rx="9" ry="3.5" fill={skinDark} />
        {/* midriff */}
        <path d="M70 126 Q100 136 130 126 L128 170 L72 170Z" fill={skin} />
        {/* blouse */}
        <path d="M68 92 Q100 80 132 92 L134 128 Q100 140 66 128Z" fill={blouseColor} />
        <path d="M66 126 Q100 138 134 126" stroke={palette.zari} strokeWidth="2.2" fill="none" />
        <path d="M88 86 Q100 102 112 86" fill={skin} />
        {/* pallu across body and falling behind the shoulder */}
        {halfSaree ? (
          <path d="M70 168 L86 172 L138 98 L126 88Z" fill={`url(#${pId})`} />
        ) : (
          <>
            <path d="M131 86 Q152 88 160 112 L180 252 Q168 262 152 256 L140 112Z" fill={`url(#${pId})`} />
            <path d="M152 256 Q168 262 180 252 L182 262 Q168 272 152 266Z" fill={`url(#${brId})`} />
            <path d="M64 172 L84 178 L142 98 L126 86Z" fill={`url(#${pId})`} />
            <path d="M64 172 L84 178 L142 98 L126 86Z" fill={`url(#${shId})`} />
          </>
        )}
        <path d="M64 172 L126 86" stroke={palette.zari} strokeWidth="2" />
        {/* arms */}
        <path d="M70 96 Q56 136 61 176" stroke={skin} strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M130 96 Q150 130 126 160" stroke={skin} strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M70 94 Q64 104 63 114" stroke={blouseColor} strokeWidth="15" strokeLinecap="round" fill="none" />
        <path d="M130 94 Q137 104 139 114" stroke={blouseColor} strokeWidth="15" strokeLinecap="round" fill="none" />
        {/* bangles */}
        <path d="M56 160 l11 1 M56 164 l11 1" stroke={palette.zari} strokeWidth="2.4" />
        {/* neck & head */}
        <rect x="93" y="64" width="14" height="22" rx="6" fill={skin} />
        <ellipse cx="100" cy="45" rx="18" ry="21" fill={hair} />
        <ellipse cx="100" cy="51" rx="14" ry="17" fill={skin} />
        <path d="M86 44 Q100 26 114 44 Q112 32 100 30 Q88 32 86 44Z" fill={hair} />
        <path d="M100 30 L100 40" stroke={palette.border} strokeWidth="1.2" />
        <circle cx="100" cy="46" r="1.4" fill="#b3121f" />
        {/* jasmine */}
        <g fill="#fbf7ea">
          <circle cx="118" cy="42" r="2" />
          <circle cx="119" cy="47" r="2" />
          <circle cx="119" cy="52" r="2" />
        </g>
        {/* jewellery */}
        <path d="M90 84 Q100 98 110 84" stroke={palette.zari} strokeWidth="2.6" fill="none" />
        <circle cx="100" cy="94" r="2.6" fill={palette.zari} />
        <circle cx="86" cy="60" r="2.4" fill={palette.zari} />
        <circle cx="114" cy="60" r="2.4" fill={palette.zari} />
        <path d="M80 152 Q100 160 122 152" stroke={palette.zari} strokeWidth="3.4" fill="none" opacity="0.9" />
      </g>
    </svg>
  );
}

/* ── Fabric on a hanger (The Rack) ─────────────────────────────────────── */

export function Hanging({ palette, category, className }: { palette: Palette; category: Category; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const b = `hb${uid}`,
    br = `hbr${uid}`,
    sh = `hsh${uid}`;
  const hanger = (
    <g>
      <path d="M50 4 q6 0 6 6 q0 5 -6 8" stroke="#8a6a46" strokeWidth="2.4" fill="none" />
      <path d="M50 18 L16 34 Q14 38 20 38 L80 38 Q86 38 84 34 Z" fill="#a17a4f" stroke="#6d5034" strokeWidth="1" />
    </g>
  );
  const isBlouse = category === "full-sleeve-blouse" || category === "half-sleeve-blouse";
  const isHalf = category === "half-saree";
  return (
    <svg viewBox="0 0 100 260" className={className} aria-hidden="true">
      <defs>
        <Motif palette={palette} id={b} scale={0.7} />
        <BorderPattern palette={palette} id={br} />
        <Sheen id={sh} />
      </defs>
      {isBlouse ? (
        <g>
          {hanger}
          <path
            d={
              category === "full-sleeve-blouse"
                ? "M30 34 L70 34 L94 120 L84 124 L68 70 L68 112 Q50 120 32 112 L32 70 L16 124 L6 120Z"
                : "M30 34 L70 34 L88 74 L74 80 L68 66 L68 112 Q50 120 32 112 L32 66 L26 80 L12 74Z"
            }
            fill={`url(#${b})`}
          />
          <path d="M42 34 Q50 50 58 34" fill="#fff" opacity="0.9" />
          <path d="M32 110 Q50 118 68 110" stroke={palette.border} strokeWidth="4" fill="none" />
          <path d="M32 110 Q50 118 68 110" stroke={palette.zari} strokeWidth="1.2" fill="none" />
        </g>
      ) : isHalf ? (
        <g>
          {hanger}
          <path d="M34 34 L66 34 L70 70 L30 70Z" fill={palette.zari} />
          <path d="M34 34 L66 34 L70 70 L30 70Z" fill={palette.border} opacity="0.55" />
          <path d="M30 70 L70 70 Q88 170 96 236 L4 236 Q12 170 30 70Z" fill={`url(#${b})`} />
          <path d="M6 214 L94 214 L96 236 L4 236Z" fill={`url(#${br})`} />
          <path d="M30 70 L70 70 Q88 170 96 236 L4 236 Q12 170 30 70Z" fill={`url(#${sh})`} />
          <path d="M66 34 L72 34 L58 170 L40 176Z" fill={palette.border} opacity="0.92" />
          <path d="M66 34 L40 176" stroke={palette.zari} strokeWidth="1.4" />
        </g>
      ) : (
        <g>
          {hanger}
          <path d="M18 36 L82 36 L84 244 Q50 252 16 244Z" fill={`url(#${b})`} />
          <path d="M18 36 L32 36 L30 248 L16 244Z" fill={`url(#${br})`} />
          <path d="M16 222 Q50 230 84 222 L84 244 Q50 252 16 244Z" fill={`url(#${br})`} />
          <g stroke={shade(palette.body, -0.4)} opacity="0.35">
            <path d="M44 40 L46 240" />
            <path d="M60 40 L64 240" />
            <path d="M74 40 L76 236" />
          </g>
          <path d="M18 36 L82 36 L84 244 Q50 252 16 244Z" fill={`url(#${sh})`} />
          <g stroke={palette.zari} strokeWidth="1.2">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M${19 + i * 5.6} ${247 - Math.abs(6 - i) * 0.4} l0 7`} />
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}

/* ── Flat swatch (thumbnails, weave orbs) ──────────────────────────────── */

export function Swatch({ palette, className, round = false }: { palette: Palette; className?: string; round?: boolean }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <Motif palette={palette} id={`s${uid}`} scale={0.8} />
        <BorderPattern palette={palette} id={`sb${uid}`} />
        <radialGradient id={`sr${uid}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
        <clipPath id={`sc${uid}`}>{round ? <circle cx="50" cy="50" r="50" /> : <rect width="100" height="100" rx="8" />}</clipPath>
      </defs>
      <g clipPath={`url(#sc${uid})`}>
        <rect width="100" height="100" fill={`url(#s${uid})`} />
        <rect y="70" width="100" height="30" fill={`url(#sb${uid})`} />
        <rect width="100" height="100" fill={`url(#sr${uid})`} />
      </g>
    </svg>
  );
}

/* ── Temple jewellery ──────────────────────────────────────────────────── */

export function Jewel({ palette, className }: { palette: Palette; className?: string }) {
  const g = "#d9ad4f",
    gd = "#9c7426",
    stone = palette.body;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" rx="10" fill="#f6efe3" />
      {palette.jewel === "choker" && (
        <g>
          <path d="M18 30 Q50 70 82 30" stroke={g} strokeWidth="10" fill="none" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const t = i / 6,
              x = 18 + 64 * t,
              y = 30 + 40 * 4 * t * (1 - t) * 0.5 + 4;
            return <circle key={i} cx={x} cy={y} r="3.4" fill={stone} stroke={gd} />;
          })}
          <path d="M44 56 L50 74 L56 56Z" fill={g} stroke={gd} />
          <circle cx="50" cy="62" r="3" fill={stone} />
        </g>
      )}
      {palette.jewel === "jhumka" && (
        <g>
          {[32, 68].map((x) => (
            <g key={x}>
              <circle cx={x} cy="24" r="6" fill={g} stroke={gd} />
              <circle cx={x} cy="24" r="2.4" fill={stone} />
              <path d={`M${x - 14} 58 Q${x} 28 ${x + 14} 58Z`} fill={g} stroke={gd} />
              {[-10, -5, 0, 5, 10].map((d) => (
                <circle key={d} cx={x + d} cy="64" r="2.6" fill="#fbf7ef" stroke="#d8cfc0" />
              ))}
            </g>
          ))}
        </g>
      )}
      {palette.jewel === "bangle" && (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx="50" cy={30 + i * 8} rx="30" ry="9" fill="none" stroke={i % 3 === 0 ? g : stone} strokeWidth="5" />
          ))}
        </g>
      )}
      {palette.jewel === "oddiyanam" && (
        <g>
          <path d="M8 46 Q50 36 92 46 L92 58 Q50 48 8 58Z" fill={g} stroke={gd} />
          <ellipse cx="50" cy="52" rx="14" ry="12" fill={g} stroke={gd} />
          <circle cx="50" cy="52" r="5" fill={stone} />
          <circle cx="32" cy="49" r="3" fill={stone} />
          <circle cx="68" cy="49" r="3" fill={stone} />
        </g>
      )}
      {palette.jewel === "necklace" && (
        <g>
          <path d="M20 18 Q50 100 80 18" stroke={g} strokeWidth="2" fill="none" />
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10,
              x = 20 + 60 * t + (t - 0.5) * -4,
              y = 18 + 4 * 41 * t * (1 - t);
            return <circle key={i} cx={x} cy={y + 4} r="5" fill={g} stroke={gd} />;
          })}
          <circle cx="50" cy="66" r="3" fill={stone} />
        </g>
      )}
    </svg>
  );
}

/** Picks the right artwork for any product. */
export function ProductArt({
  palette,
  category,
  className,
  seed = 0,
  variant = "auto",
}: {
  palette: Palette;
  category: Category;
  className?: string;
  seed?: number;
  variant?: "auto" | "figure" | "hanging" | "swatch";
}) {
  if (category === "jewellery") return <Jewel palette={palette} className={className} />;
  const v = variant === "auto" ? (category.includes("blouse") ? "hanging" : "figure") : variant;
  if (v === "hanging") return <Hanging palette={palette} category={category} className={className} />;
  if (v === "swatch") return <Swatch palette={palette} className={className} />;
  return (
    <Figure palette={palette} seed={seed} className={className} pose={(seed % 3) as 0 | 1 | 2} halfSaree={category === "half-saree"} />
  );
}

export { shade };

/* ── Flowing ribbon of joined silks (The Weave) ────────────────────────── */

export function WeaveRibbon({ palettes, images = [], className }: { palettes: Palette[]; images?: (string | null)[]; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const SEG = 300;
  const list = palettes.length ? palettes : [];
  const reps = Math.ceil(2400 / (SEG * Math.max(list.length, 1))) + 1;
  const run = Array.from({ length: reps }, () => list).flat();
  const cycle = SEG * list.length;
  // ribbon outline: a sine wave top edge with a parallel bottom edge
  const pts = (off: number) =>
    Array.from({ length: 61 }, (_, i) => {
      const x = i * 20;
      const y = off + Math.sin(i / 7.5) * 26 + Math.sin(i / 3.1) * 6;
      return `${x},${y.toFixed(1)}`;
    });
  const top = pts(52);
  const bot = pts(150).reverse();
  const d = `M${top.join(" L")} L${bot.join(" L")} Z`;
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        {list.map((p, i) => (
          <g key={i}>
            <Motif palette={p} id={`wm${uid}${i}`} scale={1.1} />
            <BorderPattern palette={p} id={`wb${uid}${i}`} />
          </g>
        ))}
        <clipPath id={`wc${uid}`}>
          <path d={d} />
        </clipPath>
        <linearGradient id={`wf${uid}`} x1="0" x2="1">
          {Array.from({ length: 17 }, (_, i) => (
            <stop key={i} offset={i / 16} stopColor={i % 2 ? "#fff" : "#000"} stopOpacity={i % 2 ? 0.22 : 0.28} />
          ))}
        </linearGradient>
        <linearGradient id={`wv${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.9" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#wc${uid})`}>
        <g className="weave__flow" style={{ ["--cycle" as string]: `${-cycle}px` }}>
          {run.map((_, k) => {
            const i = k % list.length;
            return (
              <g key={k} transform={`translate(${k * SEG} 0)`}>
                {images[i] ? (
                  <image href={images[i]!} width={SEG + 1} height="220" preserveAspectRatio="xMidYMid slice" />
                ) : (
                  <rect width={SEG + 1} height="220" fill={`url(#wm${uid}${i})`} />
                )}
                <rect x={SEG - 40} width="40" height="220" fill={`url(#wb${uid}${i})`} opacity="0.95" />
              </g>
            );
          })}
        </g>
        <path d={`M${top.join(" L")}`} fill="none" stroke="#c4953c" strokeWidth="28" />
        <path d={`M${pts(150).join(" L")}`} fill="none" stroke="#c4953c" strokeWidth="28" />
        <path d={`M${pts(62).join(" L")}`} fill="none" stroke="#f1d488" strokeWidth="1.6" />
        <path d={`M${pts(140).join(" L")}`} fill="none" stroke="#f1d488" strokeWidth="1.6" />
        <path d={`M${pts(57).join(" L")}`} fill="none" stroke="#8a5f1d" strokeWidth="3" strokeDasharray="2 6" />
        <path d={`M${pts(145).join(" L")}`} fill="none" stroke="#8a5f1d" strokeWidth="3" strokeDasharray="2 6" />
        <rect width="1200" height="220" fill={`url(#wf${uid})`} />
        <rect width="1200" height="220" fill={`url(#wv${uid})`} />
      </g>
      <path d={`M${top.join(" L")}`} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.2" />
    </svg>
  );
}
