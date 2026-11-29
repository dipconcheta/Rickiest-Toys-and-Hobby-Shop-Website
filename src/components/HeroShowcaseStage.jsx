import { useState } from 'react';
import { sfx } from '../utils/sfx';

const SHOWCASE_MODES = [
  { id: 'all', label: 'Koleksi Toko', caption: 'Figur · Kartu TCG · Blind Box' },
  { id: 'mecha', label: 'Model Kit', caption: 'Gunpla & Blokees Snap-Fit Artikulasi' },
  { id: 'tcg', label: 'Kartu & Box', caption: 'Booster Pack TCG & Kotak Blind Box' },
];

/**
 * Interactive 3D-parallax Hero Showcase using real HD official product assets:
 * - Fanned official TCG cards (Pokémon Charizard ex + Konami Yu-Gi-Oh! cards)
 * - Official Blokees crimson/gold hero figure cutout
 * - Official Blokees Ultraman blind-box display tray cutout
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
      {/* Interactive Real HD Asset Showcase Canvas */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F2EE] select-none"
      >
        {/* Clean Display Pedestal Ellipse (no grid lines, no ruler text) */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate(-50%, 0) translate(${px(6)}px, ${py(4)}px)`,
            transition: tilt.active ? 'transform 80ms ease-out' : 'transform 260ms ease-out',
          }}
          className="pointer-events-none absolute bottom-4 left-1/2 h-11 w-[74%] rounded-full border border-zinc-200/90 bg-white/90 sm:bottom-5 sm:h-14"
        />

        {/* 1. LEFT: FANNED REAL HD TCG CARDS */}
        <button
          type="button"
          onClick={onExploreCatalog}
          aria-label="Lihat koleksi kartu TCG di katalog"
          style={{
            opacity: isMechaFocus ? 0.25 : 1,
            transform: `translate(${px(-16) + (isTcgFocus ? 32 : 0)}px, ${
              py(-10) + (isTcgFocus ? -6 : 0)
            }px) scale(${isTcgFocus ? 1.08 : 1})`,
            transition: tilt.active
              ? 'transform 80ms ease-out, opacity 220ms ease-out'
              : 'transform 320ms var(--ease-playful), opacity 220ms ease-out',
          }}
          className="group absolute bottom-9 left-[5%] z-10 w-[33%] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:bottom-11 sm:left-[6%]"
        >
          <div className="animate-hero-float-slow relative aspect-[5/6] w-full">
            <img
              src="/images/gacha/ygo-abaoaqu.jpg"
              alt="Kartu Yu-Gi-Oh! A Bao A Qu"
              draggable={false}
              className="absolute bottom-2 left-0 w-[62%] -rotate-[14deg] rounded-md object-contain shadow-md ring-1 ring-black/15 transition-transform duration-200 group-hover:-translate-x-1"
            />
            <img
              src="/images/hero/hero-card-pokemon.png"
              alt="Kartu Pokémon TCG Charizard ex"
              draggable={false}
              className="relative z-10 mx-auto w-[66%] -rotate-[3deg] rounded-md object-contain shadow-lg ring-1 ring-black/15 transition-transform duration-200 group-hover:-translate-y-1"
            />
            <img
              src="/images/gacha/ygo-neos-lord.jpg"
              alt="Kartu Yu-Gi-Oh! Evil HERO Neos Lord"
              draggable={false}
              className="absolute bottom-0 right-0 z-20 w-[60%] rotate-[10deg] rounded-md object-contain shadow-md ring-1 ring-black/15 transition-transform duration-200 group-hover:translate-x-1"
            />
          </div>
        </button>

        {/* 2. CENTER: REAL HD MODEL KIT FIGURE */}
        <button
          type="button"
          onClick={onExploreCatalog}
          aria-label="Lihat koleksi model kit dan figur di katalog"
          style={{
            opacity: isTcgFocus ? 0.28 : 1,
            transform: `translate(-50%, 0) translate(${px(10)}px, ${py(8)}px) scale(${
              isMechaFocus ? 1.1 : 1
            })`,
            transition: tilt.active
              ? 'transform 80ms ease-out, opacity 220ms ease-out'
              : 'transform 320ms var(--ease-playful), opacity 220ms ease-out',
          }}
          className="group absolute bottom-6 left-1/2 z-20 w-[44%] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:bottom-7 sm:w-[42%]"
        >
          <div className="animate-hero-float relative flex items-center justify-center">
            <img
              src="/images/hero/hero-blokees-2.webp"
              alt="Figur Model Kit Blokees"
              draggable={false}
              className="max-h-48 w-full object-contain drop-shadow-[0_12px_16px_rgba(24,24,27,0.22)] transition-transform duration-200 group-hover:scale-[1.03] sm:max-h-56"
            />
          </div>
        </button>

        {/* 3. RIGHT: REAL HD BLIND BOX DISPLAY TRAY */}
        <button
          type="button"
          onClick={onTryGacha}
          aria-label="Buka simulator blind box"
          style={{
            opacity: isMechaFocus ? 0.25 : 1,
            transform: `translate(${px(18) + (isTcgFocus ? -26 : 0)}px, ${
              py(-10) + (isTcgFocus ? -4 : 0)
            }px) scale(${isTcgFocus ? 1.08 : 1})`,
            transition: tilt.active
              ? 'transform 80ms ease-out, opacity 220ms ease-out'
              : 'transform 320ms var(--ease-playful), opacity 220ms ease-out',
          }}
          className="group absolute bottom-7 right-[4%] z-10 w-[33%] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:bottom-8 sm:right-[5%]"
        >
          <div className="animate-hero-float-delayed relative flex items-center justify-center">
            <img
              src="/images/hero/hero-blokees-1.png"
              alt="Kotak Blind Box Blokees Ultraman"
              draggable={false}
              className="max-h-40 w-full rotate-[4deg] object-contain drop-shadow-[0_10px_14px_rgba(24,24,27,0.18)] transition-transform duration-200 group-hover:scale-[1.04] sm:max-h-48"
            />
          </div>
        </button>
      </div>

      {/* Caption Bar (without PALEMBANG / HG RG MG / 4X SEPEKAN tags) */}
      <div className="flex items-center justify-between gap-2 border-t border-zinc-200 px-4 py-2.5 text-xs">
        <span className="truncate font-semibold text-zinc-800">{activeMeta.caption}</span>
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
