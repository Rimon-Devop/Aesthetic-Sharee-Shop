import { Figure } from "./Silk";
import type { Palette } from "@/lib/types";

/** Red silk curtain with zari paisleys — used by the intro loader and the footer. */
export function Curtain({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cv-folds" x1="0" x2="1">
          {Array.from({ length: 25 }, (_, i) => (
            <stop key={i} offset={i / 24} stopColor={i % 2 ? "#e0262a" : "#7c0a14"} />
          ))}
        </linearGradient>
        <radialGradient id="cv-glow" cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ff6a3d" stopOpacity="0.55" />
          <stop offset="1" stopColor="#3a0309" stopOpacity="0.65" />
        </radialGradient>
        <pattern id="cv-butta" width="64" height="72" patternUnits="userSpaceOnUse">
          <path d="M32 18 l7 12 -7 12 -7 -12z" fill="#f2c25b" opacity="0.9" />
          <circle cx="32" cy="12" r="2.4" fill="#f2c25b" />
          <path d="M0 54 l5 8 -5 8 -5 -8z M64 54 l5 8 -5 8 -5 -8z" fill="#f2c25b" opacity="0.7" />
        </pattern>
        <pattern id="cv-paisley" width="150" height="190" patternUnits="userSpaceOnUse">
          <rect width="150" height="190" fill="#6d0812" />
          <g fill="none" stroke="#e5b450" strokeWidth="3">
            <path d="M70 150C28 150 22 92 56 72c28-16 46-34 34-58 34 18 42 88 12 122-9 10-20 14-32 14Z" />
            <path d="M70 136c-28 0-32-38-10-52 18-11 30-20 30-34 14 20 14 58-4 76-5 6-10 10-16 10Z" strokeWidth="2" />
            <circle cx="64" cy="112" r="8" />
            <path d="M20 170c20-20 40-20 60 0s40 20 60 0" />
          </g>
          <g fill="#e5b450">
            <circle cx="20" cy="20" r="4" />
            <circle cx="130" cy="20" r="4" />
          </g>
        </pattern>
        <pattern id="cv-border" width="40" height="70" patternUnits="userSpaceOnUse">
          <rect width="40" height="70" fill="#b8862f" />
          <path d="M0 50 L20 14 L40 50" fill="#7a0a14" stroke="#f6d27a" strokeWidth="2" />
          <circle cx="20" cy="32" r="4" fill="#f6d27a" />
          <rect y="2" width="40" height="3" fill="#f6d27a" />
          <rect y="62" width="40" height="3" fill="#f6d27a" />
        </pattern>
      </defs>
      <rect width="1200" height="700" fill="url(#cv-folds)" />
      <rect width="1200" height="700" fill="url(#cv-butta)" opacity="0.85" />
      <rect width="1200" height="700" fill="url(#cv-glow)" style={{ mixBlendMode: "multiply" }} />
      <rect x="0" width="210" height="700" fill="url(#cv-paisley)" />
      <rect x="990" width="210" height="700" fill="url(#cv-paisley)" />
      <rect x="200" width="14" height="700" fill="#e5b450" />
      <rect x="986" width="14" height="700" fill="#e5b450" />
      <path d="M0 0 H1200 V40 L600 190 L0 40Z" fill="url(#cv-border)" />
      <path d="M0 40 L600 190 L1200 40" stroke="#f6d27a" strokeWidth="5" fill="none" />
      <path d="M0 0 H1200 V700 H0Z" fill="url(#cv-glow)" opacity="0.35" />
    </svg>
  );
}

const SHELF_COLOURS = ["#b3121f", "#0f6b4b", "#d9a53f", "#1f3a9e", "#d2266b", "#5c2a8a", "#e0962a", "#6e1420", "#2b8fd0"];

/** The showroom: arched niches stacked with silks, a chandelier, two women. */
export function Showroom({ variant = 0, className }: { variant?: 0 | 1; className?: string }) {
  const left: Palette = variant === 0 ? { body: "#b5121f", border: "#d8a542", zari: "#e3b551", motif: "butta" } : { body: "#c8962f", border: "#7a1a28", zari: "#f0cd76", motif: "temple" };
  const right: Palette = variant === 0 ? { body: "#0f6b4b", border: "#d8a542", zari: "#e3b551", motif: "temple" } : { body: "#7b1a3a", border: "#156a46", zari: "#e3b551", motif: "paisley" };
  return (
    <svg viewBox="0 0 1200 680" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sr-wall${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c1a17" />
          <stop offset="0.7" stopColor="#6a2a1f" />
          <stop offset="1" stopColor="#2a0d0b" />
        </linearGradient>
        <radialGradient id={`sr-light${variant}`} cx="0.5" cy="0.15" r="0.75">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`sr-floor${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4a30" />
          <stop offset="1" stopColor="#2c140c" />
        </linearGradient>
        <linearGradient id={`sr-fade${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </linearGradient>
      </defs>
      <rect width="1200" height="680" fill={`url(#sr-wall${variant})`} />
      {/* ceiling coffers */}
      <rect width="1200" height="60" fill="#3a1410" />
      <path d="M0 60 H1200" stroke="#c9a24a" strokeWidth="3" />
      {[150, 400, 800, 1050].map((x) => (
        <circle key={x} cx={x} cy="30" r="5" fill="#ffe6b0" />
      ))}
      {/* arched niches with silk stacks */}
      {[40, 230, 790, 980].map((x, n) => (
        <g key={x}>
          <path d={`M${x} 470 V200 Q${x + 90} 110 ${x + 180} 200 V470Z`} fill="#2a0f0c" stroke="#c9a24a" strokeWidth="3" />
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => (
              <g key={`${r}-${c}`}>
                <rect x={x + 16 + c * 38} y={230 + r * 56} width="34" height="40" rx="2" fill={SHELF_COLOURS[(n * 3 + r * 4 + c) % SHELF_COLOURS.length]} />
                <rect x={x + 16 + c * 38} y={262 + r * 56} width="34" height="5" fill="#d8a542" opacity="0.85" />
              </g>
            ))
          )}
          {[0, 1, 2, 3].map((r) => (
            <rect key={r} x={x + 8} y={272 + r * 56} width="164" height="5" fill="#5b3220" />
          ))}
        </g>
      ))}
      {/* shrine frame */}
      <rect x="520" y="150" width="160" height="200" rx="6" fill="#c9a24a" />
      <rect x="532" y="162" width="136" height="176" rx="4" fill="#7a3a18" />
      <path d="M600 190 q30 40 0 120 q-30 -80 0 -120Z" fill="#e7bf63" />
      <circle cx="600" cy="214" r="18" fill="#e7bf63" />
      {/* chandelier */}
      <g stroke="#e7c27a" strokeWidth="2" fill="none">
        <path d="M600 60 V110" />
        <path d="M540 120 Q600 160 660 120" />
        <path d="M560 112 Q600 140 640 112" />
      </g>
      {[540, 560, 580, 600, 620, 640, 660].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${118 + (i % 2) * 6} v18`} stroke="#f3dfb0" strokeWidth="1.5" />
          <circle cx={x} cy={138 + (i % 2) * 6} r="3.4" fill="#fff3d6" />
        </g>
      ))}
      <rect width="1200" height="680" fill={`url(#sr-light${variant})`} />
      {/* floor & sofa */}
      <rect y="470" width="1200" height="210" fill={`url(#sr-floor${variant})`} />
      <rect x="420" y="430" width="360" height="90" rx="22" fill="#8c1d24" />
      <rect x="440" y="400" width="320" height="50" rx="18" fill="#a1262d" />
      {/* figures */}
      <g><Figure palette={left} seed={1} blouse="#7a1a28" box={{ x: 400, y: 210, w: 210 }} /></g>
      <g><Figure palette={right} seed={3} pose={1} blouse="#b5121f" box={{ x: 600, y: 205, w: 216 }} /></g>
      {/* mannequins */}
      <g opacity="0.92"><Figure palette={{ body: "#0f6b4b", border: "#b5121f", zari: "#e3b551", motif: "temple" }} seed={4} blouse="#b5121f" box={{ x: 70, y: 200, w: 190 }} /></g>
      <g opacity="0.92"><Figure palette={{ body: "#b5121f", border: "#0f6b4b", zari: "#e3b551", motif: "butta" }} seed={2} pose={1} blouse="#0f6b4b" box={{ x: 940, y: 200, w: 190 }} /></g>
      <rect width="1200" height="680" fill={`url(#sr-fade${variant})`} />
    </svg>
  );
}
