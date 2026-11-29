import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { RickiestLogo } from './BrandLogos';

export function Header({ tabs, activeTab, onTabChange, soundEnabled, onToggleSound }) {
  const navRef = useRef(null);
  const btnRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const updatePill = () => {
      const activeBtn = btnRefs.current[activeTab];
      const navEl = navRef.current;
      if (!activeBtn || !navEl) return;
      setPillStyle({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        ready: true,
      });
    };

    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeTab, tabs]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onTabChange('intro')}
          className="group flex min-h-[44px] min-w-0 items-center gap-3 rounded-lg text-left transition-transform duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <RickiestLogo className="h-9 w-9 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-tight text-zinc-950 sm:text-base">
              Rickiest Toys
            </span>
            <span className="block truncate text-xs font-medium text-zinc-500">Palembang</span>
          </div>
        </button>

        {/* Desktop Primary Navigation with Sliding Spring Indicator Pill */}
        <nav
          ref={navRef}
          aria-label="Navigasi utama"
          className="relative hidden items-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-100/70 p-1 md:flex"
        >
          {pillStyle.ready && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 rounded-lg border border-red-200 bg-white shadow-2xs transition-all duration-250"
              style={{
                left: `${pillStyle.left}px`,
                width: `${pillStyle.width}px`,
                transitionTimingFunction: 'var(--ease-playful)',
              }}
            />
          )}

          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[tab.id] = el;
                }}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(tab.id)}
                className={`relative z-10 min-h-[40px] rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                  isActive ? 'text-red-700' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Sound Effects Toggle & Quick Contact Link */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Matikan efek suara interaktif' : 'Aktifkan efek suara interaktif'}
            title={soundEnabled ? 'Efek Suara: Aktif' : 'Efek Suara: Nonaktif'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-all duration-150 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
              soundEnabled
                ? 'border-zinc-300 bg-white text-zinc-800 hover:border-red-400 hover:text-red-600'
                : 'border-zinc-200 bg-zinc-100 text-zinc-400 hover:text-zinc-700'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <a
            href="#kontak-toko"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-zinc-800 transition-all duration-150 hover:border-red-400 hover:text-red-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            Hubungi Toko
          </a>
        </div>
      </div>
    </header>
  );
}
