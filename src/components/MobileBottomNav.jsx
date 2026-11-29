export function MobileBottomNav({ tabs, activeTab, onTabChange }) {
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav
      aria-label="Navigasi seluler"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="relative grid grid-cols-4 gap-1 px-2 py-1.5">
        {/* Sliding Active Background Pill */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 top-1.5 rounded-lg border border-red-200 bg-red-50 transition-transform duration-250"
          style={{
            width: 'calc((100% - 16px - 12px) / 4)',
            left: '8px',
            transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 4}px))`,
            transitionTimingFunction: 'var(--ease-playful)',
          }}
        />

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onTabChange(tab.id)}
              className={`relative z-10 flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-semibold leading-none transition-colors duration-150 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                isActive ? 'text-red-700' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  isActive ? '-translate-y-0.5 scale-110' : ''
                }`}
              />
              <span className="max-w-full truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
