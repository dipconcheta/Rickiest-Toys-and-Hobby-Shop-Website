import { useState } from 'react';
import { sfx } from '../utils/sfx';

const SHOWCASE_MODES = [
  {
    id: 'all',
    label: 'Koleksi Toko',
    caption: 'Figur Mecha · Kartu TCG · Blind Box',
    tag: 'PALEMBANG',
  },
  {
    id: 'mecha',
    label: 'Model Kit',
    caption: 'Gunpla & Blokees Snap-Fit Artikulasi',
    tag: 'HG · RG · MG',
  },
  {
    id: 'tcg',
    label: 'Kartu & Box',
    caption: 'Booster Pack OTS & Kotak Gacha Segel',
    tag: '4X SEPEKAN',
  },
];

/**
 * Custom animated interactive hobby showcase illustration for the Hero section.
 * Handcrafted SVG diorama of a crimson-and-white mecha figure, fanned holographic TCG cards,
 * isometric blind box, and hobby dice with pointer 3D parallax & playful floating motion.
 */
export function HeroShowcaseStage({ onExploreCatalog, onTryGacha }) {
  const [mode, setMode] = useState('all');
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });

  const activeMeta = SHOWCASE_MODES.find((m) => m.id === mode) || SHOWCASE_MODES[0];

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx, y: ny, active: true });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0, active: false });
  };

  const px = (factor) => tilt.x * factor;
  const py = (factor) => tilt.y * factor;

  const isMechaFocus = mode === 'mecha';
  const isTcgFocus = mode === 'tcg';

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      {/* Interactive Diorama Canvas */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F4F5] select-none"
      >
        <svg
          viewBox="0 0 560 350"
          className="h-full w-full"
          role="img"
          aria-label="Ilustrasi animasi interaktif figur mecha, kartu TCG, kotak blind box, dan dadu hobi Rickiest Toys"
        >
          <defs>
            <pattern id="heroMatGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E4E4E7" strokeWidth="0.9" />
            </pattern>
            <pattern id="heroMatMajor" width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill="url(#heroMatGrid)" />
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#D4D4D8" strokeWidth="1" />
            </pattern>
          </defs>

          <rect width="560" height="350" fill="#FAFAFA" />
          <rect width="560" height="350" fill="url(#heroMatMajor)" />

          {/* Architectural Scale Ruler Marks */}
          <g stroke="#D4D4D8" strokeWidth="1" fontFamily="monospace" fontSize="8" fill="#A1A1AA">
            <line x1="24" y1="326" x2="536" y2="326" />
            <text x="24" y="340">SCALE 1/144 · MODEL KIT &amp; TCG</text>
            <text x="536" y="340" textAnchor="end">
              RICKIEST · PLG
            </text>
          </g>

          {/* Display Pedestal Base */}
          <g
            style={{
              transform: `translate(${px(6)}px, ${py(4)}px)`,
              transition: tilt.active ? 'transform 80ms ease-out' : 'transform 260ms ease-out',
            }}
          >
            <ellipse cx="280" cy="276" rx="196" ry="32" fill="#E4E4E7" opacity="0.65" />
            <ellipse cx="280" cy="270" rx="184" ry="26" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
            <ellipse
              cx="280"
              cy="270"
              rx="148"
              ry="18"
              fill="none"
              stroke="#DC2626"
              strokeWidth="1"
              strokeDasharray="6 5"
              opacity="0.45"
            />
          </g>

          {/* 1. LEFT: FANNED COLLECTIBLE TCG CARDS */}
          <g
            onClick={onExploreCatalog}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onExploreCatalog?.()}
            className="cursor-pointer"
            style={{
              opacity: isMechaFocus ? 0.28 : 1,
              transform: `translate(${px(-16) + (isTcgFocus ? 42 : 0)}px, ${
                py(-10) + (isTcgFocus ? -6 : 0)
              }px) scale(${isTcgFocus ? 1.08 : 1})`,
              transformOrigin: '132px 195px',
              transition: tilt.active
                ? 'transform 80ms ease-out, opacity 220ms ease-out'
                : 'transform 320ms var(--ease-playful), opacity 220ms ease-out',
            }}
          >
            <g className="animate-hero-float-slow">
              <g transform="translate(66 112) rotate(-18 42 62)">
                <rect width="84" height="122" rx="9" fill="#18181B" stroke="#3F3F46" strokeWidth="2" />
                <rect x="7" y="7" width="70" height="108" rx="5" fill="#27272A" stroke="#52525B" strokeWidth="1.2" />
                <circle cx="42" cy="54" r="20" fill="none" stroke="#DC2626" strokeWidth="2" />
                <circle cx="42" cy="54" r="7" fill="#DC2626" />
                <line x1="22" y1="54" x2="35" y2="54" stroke="#DC2626" strokeWidth="2" />
                <line x1="49" y1="54" x2="62" y2="54" stroke="#DC2626" strokeWidth="2" />
                <rect x="18" y="88" width="48" height="5" rx="2.5" fill="#52525B" />
                <rect x="26" y="98" width="32" height="4" rx="2" fill="#3F3F46" />
              </g>

              <g transform="translate(94 98) rotate(-5 44 64)">
                <rect width="88" height="128" rx="9" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.2" />
                <rect x="8" y="8" width="72" height="14" rx="3" fill="#FEF2F2" />
                <text x="14" y="18" fill="#B91C1C" fontFamily="monospace" fontSize="7.5" fontWeight="700">
                  SECRET RARE
                </text>
                <rect x="8" y="26" width="72" height="56" rx="5" fill="#18181B" />
                <polygon points="44,34 62,68 26,68" fill="#DC2626" opacity="0.9" />
                <polygon points="44,42 54,62 34,62" fill="#FFFFFF" />
                <line x1="16" y1="78" x2="54" y2="30" stroke="#FFFFFF" strokeWidth="3" opacity="0.22" />
                <rect x="10" y="90" width="52" height="5" rx="2.5" fill="#27272A" />
                <rect x="10" y="100" width="68" height="4" rx="2" fill="#D4D4D8" />
                <rect x="10" y="109" width="40" height="4" rx="2" fill="#E4E4E7" />
                <text x="76" y="114" textAnchor="end" fill="#DC2626" fontFamily="monospace" fontSize="8" fontWeight="800">
                  ★25
                </text>
              </g>

              <g transform="translate(124 126) rotate(11 40 58)">
                <rect width="80" height="114" rx="8" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
                <rect x="7" y="7" width="66" height="100" rx="5" fill="#FFFFFF" />
                <rect x="13" y="14" width="54" height="42" rx="4" fill="#FEF2F2" stroke="#FECACA" />
                <circle cx="40" cy="35" r="13" fill="#DC2626" />
                <path d="M35 35L39 39L46 31" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <text x="40" y="74" textAnchor="middle" fill="#09090B" fontFamily="monospace" fontSize="8" fontWeight="800">
                  OTS DECK
                </text>
                <rect x="18" y="82" width="44" height="4" rx="2" fill="#E4E4E7" />
                <rect x="24" y="90" width="32" height="4" rx="2" fill="#FCA5A5" />
              </g>
            </g>
          </g>

          {/* 2. CENTER: CUSTOM ARTICULATED MECHA FIGURE */}
          <g
            onClick={onExploreCatalog}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onExploreCatalog?.()}
            className="cursor-pointer"
            style={{
              opacity: isTcgFocus ? 0.3 : 1,
              transform: `translate(${px(10)}px, ${py(8)}px) scale(${isMechaFocus ? 1.09 : 1})`,
              transformOrigin: '280px 180px',
              transition: tilt.active
                ? 'transform 80ms ease-out, opacity 220ms ease-out'
                : 'transform 320ms var(--ease-playful), opacity 220ms ease-out',
            }}
          >
            <g className="animate-hero-float">
              <g className="animate-wing-breathe" style={{ transformOrigin: '280px 142px' }}>
                <polygon
                  points="262,132 192,76 206,120 248,154"
                  fill="#FFFFFF"
                  stroke="#27272A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <polygon
                  points="256,144 202,118 214,154 252,166"
                  fill="#FEF2F2"
                  stroke="#DC2626"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <polygon
                  points="298,132 368,76 354,120 312,154"
                  fill="#FFFFFF"
                  stroke="#27272A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <polygon
                  points="304,144 358,118 346,154 308,166"
                  fill="#FEF2F2"
                  stroke="#DC2626"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </g>

              <g stroke="#18181B" strokeWidth="2" strokeLinejoin="round">
                <rect x="252" y="192" width="22" height="34" rx="4" fill="#FFFFFF" />
                <rect x="249" y="224" width="26" height="38" rx="5" fill="#F4F4F5" />
                <path d="M244 262 H276 L278 272 H240 Z" fill="#DC2626" />
                <rect x="286" y="192" width="22" height="34" rx="4" fill="#FFFFFF" />
                <rect x="285" y="224" width="26" height="38" rx="5" fill="#F4F4F5" />
                <path d="M284 262 H316 L320 272 H282 Z" fill="#DC2626" />
                <rect x="256" y="218" width="14" height="10" rx="2" fill="#DC2626" />
                <rect x="290" y="218" width="14" height="10" rx="2" fill="#DC2626" />
              </g>

              <polygon
                points="250,174 310,174 304,198 256,198"
                fill="#FFFFFF"
                stroke="#18181B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect x="272" y="176" width="16" height="22" rx="3" fill="#DC2626" stroke="#18181B" strokeWidth="1.8" />

              <g stroke="#18181B" strokeWidth="2" strokeLinejoin="round">
                <polygon points="222,126 250,118 250,150 226,154" fill="#DC2626" />
                <rect x="226" y="152" width="18" height="36" rx="5" fill="#FFFFFF" />
                <circle cx="235" cy="192" r="7" fill="#27272A" />
                <polygon points="338,126 310,118 310,150 334,154" fill="#DC2626" />
                <rect x="316" y="152" width="18" height="36" rx="5" fill="#FFFFFF" />
                <circle cx="325" cy="192" r="7" fill="#27272A" />
                <rect x="331" y="164" width="10" height="44" rx="4" fill="#18181B" />
                <rect x="333" y="170" width="6" height="14" rx="2" fill="#DC2626" />
              </g>

              <polygon
                points="248,120 312,120 306,174 254,174"
                fill="#18181B"
                stroke="#18181B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <polygon points="256,128 304,128 299,156 261,156" fill="#DC2626" />
              <polygon points="280,132 290,142 280,152 270,142" fill="#FFFFFF" />
              <circle cx="280" cy="142" r="3.5" fill="#DC2626" className="animate-pulse" />

              <g stroke="#18181B" strokeWidth="2" strokeLinejoin="round">
                <rect x="262" y="84" width="36" height="32" rx="8" fill="#FFFFFF" />
                <rect x="267" y="96" width="26" height="8" rx="3" fill="#18181B" />
                <rect x="271" y="98.5" width="7" height="3" rx="1.5" fill="#EF4444" />
                <rect x="282" y="98.5" width="7" height="3" rx="1.5" fill="#EF4444" />
                <polygon points="280,92 246,72 252,84 280,98 308,84 314,72" fill="#DC2626" />
                <rect x="276" y="76" width="8" height="14" rx="2" fill="#FFFFFF" />
              </g>

              {isMechaFocus && (
                <g className="animate-view-enter" fontFamily="monospace" fontSize="8.5" fontWeight="700">
                  <line x1="312" y1="84" x2="364" y2="62" stroke="#DC2626" strokeWidth="1.2" />
                  <circle cx="312" cy="84" r="3" fill="#DC2626" />
                  <rect x="364" y="50" width="96" height="22" rx="5" fill="#FFFFFF" stroke="#DC2626" />
                  <text x="412" y="64" textAnchor="middle" fill="#B91C1C">
                    22 SENDI SNAP-FIT
                  </text>
                </g>
              )}
            </g>
          </g>

          {/* 3. RIGHT: ISOMETRIC BLIND BOX & BOARD-GAME DIE */}
          <g
            onClick={onTryGacha}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onTryGacha?.()}
            className="cursor-pointer"
            style={{
              opacity: isMechaFocus ? 0.28 : 1,
              transform: `translate(${px(20) + (isTcgFocus ? -38 : 0)}px, ${
                py(-12) + (isTcgFocus ? -4 : 0)
              }px) scale(${isTcgFocus ? 1.08 : 1})`,
              transformOrigin: '436px 205px',
              transition: tilt.active
                ? 'transform 80ms ease-out, opacity 220ms ease-out'
                : 'transform 320ms var(--ease-playful), opacity 220ms ease-out',
            }}
          >
            <g className="animate-hero-float-delayed">
              <g transform="translate(382 146)">
                <polygon
                  points="8,36 56,60 56,122 8,98"
                  fill="#FFFFFF"
                  stroke="#18181B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <polygon
                  points="104,36 56,60 56,122 104,98"
                  fill="#FEF2F2"
                  stroke="#18181B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <g className="animate-lid-peek">
                  <polygon
                    points="56,10 104,34 56,58 8,34"
                    fill="#DC2626"
                    stroke="#991B1B"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <line x1="32" y1="22" x2="80" y2="46" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="4 3" />
                </g>
                <text
                  x="32"
                  y="93"
                  textAnchor="middle"
                  fill="#DC2626"
                  fontFamily="monospace"
                  fontSize="26"
                  fontWeight="800"
                >
                  ?
                </text>
                <text
                  x="80"
                  y="88"
                  textAnchor="middle"
                  fill="#18181B"
                  fontFamily="monospace"
                  fontSize="8.5"
                  fontWeight="800"
                >
                  BLIND
                </text>
                <text
                  x="80"
                  y="100"
                  textAnchor="middle"
                  fill="#DC2626"
                  fontFamily="monospace"
                  fontSize="8.5"
                  fontWeight="800"
                >
                  BOX
                </text>
              </g>

              <g transform="translate(466 106) rotate(14 18 18)">
                <rect width="36" height="36" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
                <circle cx="11" cy="11" r="2.8" fill="#DC2626" />
                <circle cx="25" cy="11" r="2.8" fill="#18181B" />
                <circle cx="18" cy="18" r="2.8" fill="#DC2626" />
                <circle cx="11" cy="25" r="2.8" fill="#18181B" />
                <circle cx="25" cy="25" r="2.8" fill="#DC2626" />
              </g>
            </g>
          </g>

          <g fill="#DC2626" opacity="0.75">
            <path d="M198 62 L201 68 L207 71 L201 74 L198 80 L195 74 L189 71 L195 68 Z" className="animate-pulse" />
            <path d="M398 92 L400 96 L404 98 L400 100 L398 104 L396 100 L392 98 L396 96 Z" />
            <circle cx="496" cy="238" r="3" opacity="0.5" />
            <circle cx="64" cy="242" r="2.5" opacity="0.45" />
          </g>
        </svg>
      </div>

      {/* Caption Bar */}
      <div className="flex items-center justify-between gap-2 border-t border-zinc-200 px-4 py-2.5 text-xs">
        <span className="truncate font-semibold text-zinc-800">{activeMeta.caption}</span>
        <span className="shrink-0 font-mono font-semibold tabular-nums text-red-600">
          {activeMeta.tag}
        </span>
      </div>

      {/* Interactive Focus Mode Switcher */}
      <div
        role="tablist"
        aria-label="Mode sorotan koleksi toko"
        className="grid grid-cols-3 gap-1 border-t border-zinc-200 bg-zinc-50 p-1.5"
      >
        {SHOWCASE_MODES.map((item) => {
          const isSelected = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                sfx.playTabSwitch();
                setMode(item.id);
              }}
              className={`min-h-[38px] truncate rounded-md px-2 text-[11px] font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                isSelected
                  ? 'border border-red-200 bg-white text-red-700'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
