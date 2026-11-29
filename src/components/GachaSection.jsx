import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, RotateCcw, Scissors, Sparkles } from 'lucide-react';
import { GACHA_BOX_SERIES, STORE_INFO } from '../data/mockData';
import { sfx } from '../utils/sfx';
import { TokopediaLogo } from './BrandLogos';
import { ParticleBurstCanvas } from './ParticleBurstCanvas';

function drawWeightedItem(pool) {
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let rand = Math.random() * total;
  for (const item of pool) {
    rand -= item.weight;
    if (rand <= 0) return item;
  }
  return pool[0];
}

export function GachaSection({ onNavigateCatalog }) {
  const [selectedBoxId, setSelectedBoxId] = useState(GACHA_BOX_SERIES[0].id);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'anticipation' | 'shaking' | 'popping' | 'revealed'
  const [pulledItem, setPulledItem] = useState(null);
  const [pullCount, setPullCount] = useState(0);
  const [showOdds, setShowOdds] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  // Interactive 3D packaging inspection state (design-dna 3d_elements)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false });

  // Interactive perforated tear-strip drag state
  const [sealProgress, setSealProgress] = useState(0);
  const [isDraggingSeal, setIsDraggingSeal] = useState(false);
  const sealTrackRef = useRef(null);
  const lastTickStepRef = useRef(0);

  // Animated stat bar fill on reveal
  const [animateStats, setAnimateStats] = useState(false);

  const timersRef = useRef([]);

  const currentSeries =
    GACHA_BOX_SERIES.find((box) => box.id === selectedBoxId) || GACHA_BOX_SERIES[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const isBusy = phase === 'anticipation' || phase === 'shaking' || phase === 'popping';

  const handleSelectSeries = (boxId) => {
    if (isBusy) return;
    sfx.playTabSwitch();
    clearTimers();
    setSelectedBoxId(boxId);
    setPhase('idle');
    setPulledItem(null);
    setSealProgress(0);
    setAnimateStats(false);
  };

  const triggerUnboxSequence = () => {
    if (isBusy) return;
    clearTimers();
    setTilt({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false });
    setSealProgress(100);
    sfx.playClick();

    // Beat 1: Disney Anticipation + Squash (150ms)
    setPhase('anticipation');

    // Beat 2: Escalating Physics Wobble & Tension Ticks (150ms -> 920ms)
    timersRef.current.push(
      setTimeout(() => {
        setPhase('shaking');
      }, 150)
    );

    const tickSchedule = [
      { ms: 200, pitch: 0.95 },
      { ms: 390, pitch: 1.08 },
      { ms: 560, pitch: 1.2 },
      { ms: 710, pitch: 1.35 },
      { ms: 840, pitch: 1.5 },
    ];
    tickSchedule.forEach(({ ms, pitch }) => {
      timersRef.current.push(setTimeout(() => sfx.playShakeTick(pitch), ms));
    });

    // Beat 3: Cardboard Seal Tear & Upward Stretch Pop + Canvas Particle Burst (940ms)
    timersRef.current.push(
      setTimeout(() => {
        setPhase('popping');
        sfx.playSealTear();
        const result = drawWeightedItem(currentSeries.pool);
        setPulledItem(result);
        setBurstKey((k) => k + 1);
      }, 940)
    );

    // Beat 4: Hero Collectible Reveal & Follow-Through Stat Roll (1180ms)
    timersRef.current.push(
      setTimeout(() => {
        setPullCount((c) => c + 1);
        setPhase('revealed');
        setPulledItem((current) => {
          if (current?.rarity === 'SECRET_CHASE') {
            sfx.playRevealSecret();
          } else {
            sfx.playRevealStandard();
          }
          return current;
        });

        timersRef.current.push(
          setTimeout(() => {
            setAnimateStats(true);
          }, 90)
        );
      }, 1180)
    );
  };

  const handleReset = () => {
    clearTimers();
    sfx.playTabSwitch();
    setPhase('idle');
    setPulledItem(null);
    setSealProgress(0);
    setAnimateStats(false);
  };

  // Pointer 3D tilt handler on packaging box
  const handleBoxPointerMove = (e) => {
    if (isBusy) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 18;
    const rx = (0.5 - py) * 16;
    setTilt({
      rx,
      ry,
      sheenX: Math.round(px * 100),
      sheenY: Math.round(py * 100),
      active: true,
    });
  };

  const handleBoxPointerLeave = () => {
    setTilt({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false });
  };

  // Interactive Perforated Seal Drag Handlers
  const updateSealFromClientX = (clientX) => {
    if (!sealTrackRef.current || isBusy) return;
    const rect = sealTrackRef.current.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, rawPct));
    setSealProgress(clamped);

    const step = Math.floor(clamped / 22);
    if (step > lastTickStepRef.current) {
      lastTickStepRef.current = step;
      sfx.playShakeTick(1 + step * 0.12);
    }

    if (clamped >= 84) {
      setIsDraggingSeal(false);
      lastTickStepRef.current = 0;
      triggerUnboxSequence();
    }
  };

  const handleSealPointerDown = (e) => {
    if (isBusy) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    lastTickStepRef.current = 0;
    setIsDraggingSeal(true);
    updateSealFromClientX(e.clientX);
  };

  const handleSealPointerMove = (e) => {
    if (!isDraggingSeal || isBusy) return;
    e.stopPropagation();
    updateSealFromClientX(e.clientX);
  };

  const handleSealPointerUp = (e) => {
    if (!isDraggingSeal) return;
    e.stopPropagation();
    setIsDraggingSeal(false);
    if (sealProgress < 84 && !isBusy) {
      setSealProgress(0);
      lastTickStepRef.current = 0;
    }
  };

  const boxAnimationClass =
    phase === 'anticipation'
      ? 'animate-box-anticipation'
      : phase === 'shaking'
        ? 'animate-box-wobble'
        : phase === 'popping'
          ? 'animate-box-pop'
          : !tilt.active
            ? 'animate-box-float'
            : '';

  return (
    <div className="mx-auto max-w-3xl space-y-6 sm:space-y-8">
      {/* Section Header */}
      <div className="space-y-2 text-center">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-red-600">
          Kotak Asli Etalase Tokopedia · Rickiest Toys
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
          Simulator Unboxing Kotak Segel Asli
        </h1>
        <p className="mx-auto max-w-prose text-sm text-zinc-600">
          Pilih kemasan asli toko di bawah, miringkan kotak dalam 3D, lalu geser segel merah atau klik
          untuk merasakan sensasi membuka koleksi resmi.
        </p>
      </div>

      {/* Series Switcher (Progressive Disclosure of Store Gacha Boxes) */}
      <div
        role="tablist"
        aria-label="Pilih seri kotak gacha asli toko"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {GACHA_BOX_SERIES.map((box) => {
          const isSelected = box.id === currentSeries.id;
          return (
            <button
              key={box.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              disabled={isBusy}
              onClick={() => handleSelectSeries(box.id)}
              className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50 ${
                isSelected
                  ? 'border-red-400 bg-red-50 text-red-700'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
              }`}
            >
              <span>{box.shortLabel}</span>
              <span className="ml-1.5 font-mono text-[11px] tabular-nums opacity-75">
                {box.priceFormatted.split('/')[0].trim()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Unboxing Stage */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 sm:p-8">
        {/* Canvas 2D Confetti & Starlight Burst (design-dna visual_effects) */}
        <ParticleBurstCanvas
          burstKey={burstKey}
          variant={pulledItem?.rarity === 'SECRET_CHASE' ? 'secret' : 'standard'}
          count={pulledItem?.rarity === 'SECRET_CHASE' ? 54 : 36}
        />

        {phase !== 'revealed' ? (
          <div className="flex flex-col items-center gap-6 text-center">
            {/* 3D Physical Packaging Stage */}
            <div
              className="relative flex flex-col items-center pt-2"
              style={{ perspective: '950px' }}
            >
              <div
                onPointerMove={handleBoxPointerMove}
                onPointerLeave={handleBoxPointerLeave}
                className={`relative select-none ${boxAnimationClass}`}
                style={
                  phase === 'idle' && tilt.active
                    ? {
                        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.02)`,
                        transition: 'transform 90ms cubic-bezier(0.2, 0, 0, 1)',
                      }
                    : {
                        transition: 'transform 220ms cubic-bezier(0.2, 0, 0, 1)',
                      }
                }
              >
                {/* Interactive Perforated Tear-Seal Strip on Top of Box */}
                <div
                  ref={sealTrackRef}
                  onPointerDown={handleSealPointerDown}
                  onPointerMove={handleSealPointerMove}
                  onPointerUp={handleSealPointerUp}
                  onPointerCancel={handleSealPointerUp}
                  role="slider"
                  aria-label="Geser segel ke kanan untuk merobek kotak misteri"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(sealProgress)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      triggerUnboxSequence();
                    }
                  }}
                  className="relative z-10 mb-2 flex h-9 w-60 touch-none items-center overflow-hidden rounded-lg border border-dashed border-red-400 bg-red-50 px-2.5 text-xs font-semibold text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:w-64"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 bg-red-600/15 transition-[width] duration-75"
                    style={{ width: `${sealProgress}%` }}
                  />
                  <div
                    className="pointer-events-none flex items-center gap-1.5 transition-transform duration-75"
                    style={{ transform: `translateX(${sealProgress * 1.65}px)` }}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-red-600 text-white">
                      <Scissors className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider">
                      {sealProgress > 15 ? 'Robek Segel...' : 'Geser Segel Sobek'}
                    </span>
                  </div>
                </div>

                {/* Real Tokopedia Packaging Box Button */}
                <button
                  type="button"
                  onClick={triggerUnboxSequence}
                  disabled={isBusy}
                  aria-label={`Buka kotak asli ${currentSeries.boxTitle}`}
                  className={`group relative block overflow-hidden rounded-xl border-2 bg-zinc-100 p-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-wait ${
                    isBusy ? 'border-red-500' : 'border-zinc-300 hover:border-red-500'
                  }`}
                >
                  <div className="relative h-56 w-56 overflow-hidden rounded-lg bg-zinc-900 sm:h-64 sm:w-64">
                    <img
                      src={currentSeries.boxImage}
                      alt={currentSeries.boxTitle}
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    {/* Dynamic Gloss Specular Foil Sheen on 3D Tilt */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                      style={{
                        opacity: tilt.active ? 0.28 : 0,
                        background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255,255,255,0.85), transparent 58%)`,
                      }}
                    />
                    {/* Authentic Store Box Price Tag Corner */}
                    <span className="absolute bottom-2 right-2 rounded-md border border-zinc-700 bg-zinc-950/85 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
                      {currentSeries.priceFormatted}
                    </span>
                  </div>
                </button>
              </div>

              {/* Secondary Motion Layer: Responsive Floor Shadow */}
              <div
                aria-hidden="true"
                className={`mt-3 h-3 w-44 rounded-full bg-zinc-900/20 blur-[3px] transition-transform duration-150 ${
                  phase === 'idle' && !tilt.active ? 'animate-shadow-breathe' : ''
                }`}
                style={
                  phase === 'anticipation'
                    ? { transform: 'scaleX(1.18)', opacity: 0.34 }
                    : phase === 'popping'
                      ? { transform: 'scaleX(0.65)', opacity: 0.08 }
                      : undefined
                }
              />
            </div>

            {/* Box Metadata & Single Primary CTA */}
            <div className="space-y-3">
              <p className="text-sm font-bold text-zinc-900">{currentSeries.boxTitle}</p>

              <div className="flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={triggerUnboxSequence}
                  disabled={isBusy}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-red-700 active:scale-[0.96] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {phase === 'anticipation' || phase === 'shaking'
                      ? 'Mengocok Kotak...'
                      : phase === 'popping'
                        ? 'Membuka Segel!'
                        : 'Buka Kotak Misteri'}
                  </span>
                </button>

                <a
                  href={currentSeries.tokopediaUrl || STORE_INFO.tokopediaGachaShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors duration-150 hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <TokopediaLogo className="h-4 w-4 shrink-0" />
                  <span>Lihat Box di Tokopedia</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <p className="font-mono text-xs tabular-nums text-zinc-500">
                Total percobaan sesi ini: {pullCount}
              </p>
            </div>
          </div>
        ) : (
          /* Revealed Collectible Card with Staged Follow-Through */
          <div className="animate-reveal-enter grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-5" style={{ perspective: '900px' }}>
              <div
                onPointerMove={handleBoxPointerMove}
                onPointerLeave={handleBoxPointerLeave}
                style={
                  tilt.active
                    ? {
                        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.02)`,
                        transition: 'transform 85ms cubic-bezier(0.2, 0, 0, 1)',
                      }
                    : {
                        transition: 'transform 240ms cubic-bezier(0.2, 0, 0, 1)',
                      }
                }
                className={`relative overflow-hidden rounded-xl border-2 ${
                  currentSeries.imageFit === 'contain' ? 'bg-zinc-950 p-2.5' : 'bg-zinc-50'
                } ${pulledItem.rarity === 'SECRET_CHASE' ? 'border-red-500' : 'border-zinc-200'}`}
              >
                <img
                  src={pulledItem.image}
                  alt={pulledItem.characterName}
                  draggable={false}
                  className={`aspect-square w-full ${
                    currentSeries.imageFit === 'contain'
                      ? 'rounded-lg object-contain'
                      : 'object-cover'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    opacity: tilt.active ? 0.28 : 0,
                    background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255,255,255,0.85), transparent 58%)`,
                  }}
                />
              </div>
            </div>

            <div className="min-w-0 space-y-4 sm:col-span-7">
              <div className="space-y-1.5">
                <span
                  className={`animate-badge-pop inline-block rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    pulledItem.rarity === 'SECRET_CHASE'
                      ? 'border-red-300 bg-red-50 text-red-700'
                      : 'border-zinc-200 bg-zinc-100 text-zinc-700'
                  }`}
                >
                  {pulledItem.rarityLabel}
                </span>
                <h2 className="text-xl font-bold text-zinc-950">{pulledItem.characterName}</h2>
                <p className="text-xs font-medium text-zinc-500">{pulledItem.series}</p>
              </div>

              <p className="text-sm leading-relaxed text-zinc-600">{pulledItem.description}</p>

              {/* Animated Stat Meters with Tabular Numbers */}
              <div className="grid grid-cols-2 gap-4 border-y border-zinc-200 py-3.5">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-zinc-500">Power Rating</span>
                    <span className="font-mono text-sm font-bold tabular-nums text-zinc-950">
                      {pulledItem.powerStat}/100
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-red-600 transition-all duration-500 ease-out"
                      style={{ width: animateStats ? `${pulledItem.powerStat}%` : '0%' }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-zinc-500">
                      {currentSeries.statSecondaryLabel}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-zinc-950">
                      {pulledItem.articulationJoints} {currentSeries.statSecondaryUnit}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-zinc-800 transition-all delay-75 duration-500 ease-out"
                      style={{
                        width: animateStats
                          ? `${Math.min(100, pulledItem.articulationJoints * 3.6)}%`
                          : '0%',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Actions: 1 Primary CTA + Clean Secondary Actions */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-red-700 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Buka Box Lainnya</span>
                </button>

                <a
                  href={currentSeries.tokopediaUrl || STORE_INFO.tokopediaGachaShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors duration-150 hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <TokopediaLogo className="h-4 w-4 shrink-0" />
                  <span>Beli Box Asli</span>
                </a>

                <button
                  type="button"
                  onClick={onNavigateCatalog}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-semibold text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  Katalog Toko
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progressive Disclosure: Odds & Drop List with 1/3 Micro-Cascade Stagger */}
      <div className="rounded-xl border border-zinc-200 bg-white">
        <button
          type="button"
          onClick={() => {
            sfx.playTabSwitch();
            setShowOdds((prev) => !prev);
          }}
          aria-expanded={showOdds}
          className="flex min-h-[48px] w-full items-center justify-between px-5 py-3 text-left text-sm font-semibold text-zinc-800 transition-colors duration-150 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <span>Daftar Isi &amp; Peluang — {currentSeries.shortLabel}</span>
          {showOdds ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showOdds && (
          <div className="divide-y divide-zinc-200 border-t border-zinc-200 px-5">
            {currentSeries.pool.map((item, idx) => (
              <div
                key={item.id}
                style={{ '--stagger-delay': `${Math.min(idx * 35, 180)}ms` }}
                className="animate-cascade-in flex items-center justify-between gap-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.characterName}
                    className={`h-10 w-10 shrink-0 rounded-md border border-zinc-200 ${
                      currentSeries.imageFit === 'contain'
                        ? 'bg-zinc-950 object-contain p-0.5'
                        : 'object-cover'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-zinc-900">{item.characterName}</p>
                    <p className="truncate text-xs text-zinc-500">{item.series}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-red-600">
                  {item.rarityLabel}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
