import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Package,
  RefreshCw,
  RotateCcw,
  Scissors,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { GACHA_BOX_SERIES, STORE_INFO } from '../data/mockData';
import { sfx } from '../utils/sfx';
import { TokopediaLogo } from './BrandLogos';
import { ParticleBurstCanvas } from './ParticleBurstCanvas';

const STORAGE_KEY = 'rickiest_gacha_collection_v1';

function createInitialTrays() {
  const trays = {};
  for (const series of GACHA_BOX_SERIES) {
    trays[series.id] = Array.from({ length: 6 }, (_, i) => ({
      slotNumber: i + 1,
      openedItem: null,
    }));
  }
  return trays;
}

function loadPersistedState() {
  if (typeof window === 'undefined') {
    return { collectionBySeries: {}, recentPulls: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { collectionBySeries: {}, recentPulls: [] };
    const parsed = JSON.parse(raw);
    return {
      collectionBySeries:
        parsed && typeof parsed.collectionBySeries === 'object' && parsed.collectionBySeries
          ? parsed.collectionBySeries
          : {},
      recentPulls: Array.isArray(parsed?.recentPulls) ? parsed.recentPulls : [],
    };
  } catch {
    return { collectionBySeries: {}, recentPulls: [] };
  }
}

function savePersistedState(collectionBySeries, recentPulls) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ collectionBySeries, recentPulls })
    );
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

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
  const [burstKey, setBurstKey] = useState(0);

  // Persisted collection & recent pull log
  const [persistedInit] = useState(() => loadPersistedState());
  const [collectionBySeries, setCollectionBySeries] = useState(persistedInit.collectionBySeries);
  const [recentPulls, setRecentPulls] = useState(persistedInit.recentPulls);

  // 6-slot counter display tray per series
  const [traysBySeries, setTraysBySeries] = useState(() => createInitialTrays());
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [peekAll, setPeekAll] = useState(false);

  // Interactive 3D packaging inspection state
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

  const currentTray = traysBySeries[currentSeries.id] || [];
  const activeSlot = currentTray.find((s) => s.slotNumber === selectedSlot) || currentTray[0];
  const unopenedCount = currentTray.filter((s) => !s.openedItem).length;

  const seriesCollection = collectionBySeries[currentSeries.id] || {};
  const ownedUniqueCount = currentSeries.pool.filter(
    (item) => (seriesCollection[item.id] || 0) > 0
  ).length;
  const seriesTotalPulls = Object.values(seriesCollection).reduce((sum, n) => sum + n, 0);
  const seriesRecentPulls = recentPulls
    .filter((entry) => entry.seriesId === currentSeries.id)
    .slice(0, 4);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    savePersistedState(collectionBySeries, recentPulls);
  }, [collectionBySeries, recentPulls]);

  const isBusy = phase === 'anticipation' || phase === 'shaking' || phase === 'popping';

  const handleSelectSeries = (boxId) => {
    if (isBusy) return;
    sfx.playTabSwitch();
    clearTimers();
    setSelectedBoxId(boxId);
    const nextTray = traysBySeries[boxId] || [];
    const firstUnopened = nextTray.find((s) => !s.openedItem);
    setSelectedSlot(firstUnopened ? firstUnopened.slotNumber : 1);
    setPhase('idle');
    setPulledItem(null);
    setSealProgress(0);
    setAnimateStats(false);
    setTilt({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false });
  };

  const handleSelectSlot = (slotNumber) => {
    if (isBusy) return;
    const target = currentTray.find((s) => s.slotNumber === slotNumber);
    if (!target || target.openedItem) return;
    sfx.playTabSwitch();
    clearTimers();
    setSelectedSlot(slotNumber);
    setPhase('idle');
    setPulledItem(null);
    setSealProgress(0);
    setAnimateStats(false);
    setTilt({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false });
  };

  const triggerUnboxSequence = () => {
    if (isBusy || !activeSlot || activeSlot.openedItem) return;
    clearTimers();
    setTilt({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false });
    setSealProgress(100);
    sfx.playClick();

    const activeSeriesId = currentSeries.id;
    const targetSlot = selectedSlot;
    let pulledResult = null;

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
        pulledResult = drawWeightedItem(currentSeries.pool);
        setPulledItem(pulledResult);
        setBurstKey((k) => k + 1);
      }, 940)
    );

    // Beat 4: Hero Collectible Reveal, Tray Mark & Collection Save (1180ms)
    timersRef.current.push(
      setTimeout(() => {
        setPhase('revealed');

        if (pulledResult) {
          if (pulledResult.rarity === 'SECRET_CHASE') {
            sfx.playRevealSecret();
          } else {
            sfx.playRevealStandard();
          }

          setTraysBySeries((prev) => ({
            ...prev,
            [activeSeriesId]: (prev[activeSeriesId] || []).map((slot) =>
              slot.slotNumber === targetSlot ? { ...slot, openedItem: pulledResult } : slot
            ),
          }));

          setCollectionBySeries((prev) => {
            const seriesMap = prev[activeSeriesId] || {};
            return {
              ...prev,
              [activeSeriesId]: {
                ...seriesMap,
                [pulledResult.id]: (seriesMap[pulledResult.id] || 0) + 1,
              },
            };
          });

          setRecentPulls((prev) =>
            [
              {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                seriesId: activeSeriesId,
                slotNumber: targetSlot,
                item: pulledResult,
              },
              ...prev,
            ].slice(0, 12)
          );
        }

        timersRef.current.push(
          setTimeout(() => {
            setAnimateStats(true);
          }, 90)
        );
      }, 1180)
    );
  };

  const handleRestockTray = () => {
    if (isBusy) return;
    clearTimers();
    sfx.playTabSwitch();
    setTraysBySeries((prev) => ({
      ...prev,
      [currentSeries.id]: Array.from({ length: 6 }, (_, i) => ({
        slotNumber: i + 1,
        openedItem: null,
      })),
    }));
    setSelectedSlot(1);
    setPhase('idle');
    setPulledItem(null);
    setSealProgress(0);
    setAnimateStats(false);
  };

  const handlePickAnotherBox = () => {
    if (isBusy) return;
    clearTimers();
    sfx.playTabSwitch();
    const nextUnopened = currentTray.find((s) => !s.openedItem);
    if (nextUnopened) {
      setSelectedSlot(nextUnopened.slotNumber);
    }
    setPhase('idle');
    setPulledItem(null);
    setSealProgress(0);
    setAnimateStats(false);
  };

  const handleResetCollection = () => {
    if (isBusy) return;
    sfx.playTabSwitch();
    setCollectionBySeries((prev) => {
      const next = { ...prev };
      delete next[currentSeries.id];
      return next;
    });
    setRecentPulls((prev) => prev.filter((entry) => entry.seriesId !== currentSeries.id));
  };

  // Pointer 3D tilt handler on packaging box & revealed card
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

  const completionPct =
    currentSeries.pool.length > 0
      ? Math.round((ownedUniqueCount / currentSeries.pool.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Compact Page Header */}
      <div className="space-y-1.5">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-red-600">
          Kotak Asli Etalase Tokopedia · Rickiest Toys
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
          Simulator Blind Box &amp; Koleksi
        </h1>
        <p className="max-w-prose text-sm text-zinc-600">
          Pilih posisi kotak di tray etalase toko, sobek segelnya, dan lengkapi album koleksimu.
        </p>
      </div>

      {/* Visual Series Picker */}
      <div
        role="tablist"
        aria-label="Pilih seri kotak gacha asli toko"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {GACHA_BOX_SERIES.map((box) => {
          const isSelected = box.id === currentSeries.id;
          const mapForBox = collectionBySeries[box.id] || {};
          const ownedForBox = box.pool.filter((item) => (mapForBox[item.id] || 0) > 0).length;

          return (
            <button
              key={box.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              disabled={isBusy}
              onClick={() => handleSelectSeries(box.id)}
              className={`flex min-h-[60px] min-w-0 items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50 ${
                isSelected
                  ? 'border-red-500 bg-red-50/70'
                  : 'border-zinc-200 bg-white hover:border-zinc-300'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={box.boxImage}
                  alt={box.shortLabel}
                  className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-950">{box.shortLabel}</p>
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    {box.priceFormatted}
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                  isSelected
                    ? 'border-red-200 bg-white text-red-700'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                }`}
              >
                {ownedForBox}/{box.pool.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2-Column Main Split: Left Unboxing Stage + Right Collector's Shelf */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN (7/12): Tray Picker + Interactive Unboxing Stage */}
        <section className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-7">
          <ParticleBurstCanvas
            burstKey={burstKey}
            variant={pulledItem?.rarity === 'SECRET_CHASE' ? 'secret' : 'standard'}
            count={pulledItem?.rarity === 'SECRET_CHASE' ? 54 : 36}
          />

          {/* 6-Slot Display Box Tray Selector */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-red-600" />
                <span className="text-xs font-bold text-zinc-900">
                  Tray Display Toko · Pilih Kotak
                </span>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-zinc-700">
                  Sisa {unopenedCount}/6
                </span>
              </div>

              <button
                type="button"
                onClick={handleRestockTray}
                disabled={isBusy}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Tray Baru</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {currentTray.map((slot) => {
                const isOpened = Boolean(slot.openedItem);
                const isSelected = !isOpened && slot.slotNumber === selectedSlot;

                return (
                  <button
                    key={slot.slotNumber}
                    type="button"
                    disabled={isOpened || isBusy}
                    onClick={() => handleSelectSlot(slot.slotNumber)}
                    aria-label={
                      isOpened
                        ? `Kotak nomor ${slot.slotNumber} sudah dibuka (${slot.openedItem.characterName})`
                        : `Pilih kotak nomor ${slot.slotNumber}`
                    }
                    className={`relative flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-lg border p-1.5 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                      isOpened
                        ? 'cursor-not-allowed border-zinc-200 bg-zinc-50 opacity-80'
                        : isSelected
                          ? 'border-red-500 bg-red-50/70'
                          : 'border-zinc-200 bg-white hover:border-zinc-400'
                    }`}
                  >
                    {isOpened ? (
                      <>
                        <div className="relative h-8 w-8 overflow-hidden rounded border border-zinc-200">
                          <img
                            src={slot.openedItem.image}
                            alt={slot.openedItem.characterName}
                            className={`h-full w-full ${
                              currentSeries.imageFit === 'contain'
                                ? 'bg-zinc-950 object-contain p-0.5'
                                : 'object-cover'
                            }`}
                          />
                        </div>
                        <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold tabular-nums text-zinc-500">
                          <Check className="h-3 w-3 text-emerald-600" />#{slot.slotNumber}
                        </span>
                      </>
                    ) : (
                      <>
                        <img
                          src={currentSeries.boxImage}
                          alt={`Kotak ${slot.slotNumber}`}
                          className="h-8 w-8 rounded border border-zinc-200 object-cover"
                        />
                        <span
                          className={`font-mono text-[10px] font-semibold tabular-nums ${
                            isSelected ? 'text-red-700' : 'text-zinc-600'
                          }`}
                        >
                          #{slot.slotNumber} · {isSelected ? 'Dipilih' : 'Segel'}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Stage Area */}
          <div className="mt-6 border-t border-zinc-200 pt-6">
            {unopenedCount === 0 && phase !== 'revealed' ? (
              /* Case A: Tray Empty Restock Prompt */
              <div className="flex flex-col items-center gap-4 py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-red-600">
                  <Package className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-zinc-950">
                    Semua 6 kotak di tray ini sudah dibuka.
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Buka tray segel baru untuk lanjut mengoleksi karakter di seri{' '}
                    {currentSeries.shortLabel}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRestockTray}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Isi Ulang Tray Baru (6 Kotak)</span>
                </button>
              </div>
            ) : phase !== 'revealed' ? (
              /* Case B: Sealed Box 3D Inspection & Tear Strip */
              <div className="flex flex-col items-center gap-5 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-red-700">
                  Kotak #{selectedSlot} · Tersegel
                </span>

                <div
                  className="relative flex flex-col items-center pt-1"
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
                    {/* Interactive Perforated Tear-Seal Strip */}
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
                      className="relative z-10 mb-2 flex h-9 w-56 cursor-pointer touch-none items-center overflow-hidden rounded-lg border border-dashed border-red-400 bg-red-50 px-2.5 text-xs font-semibold text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:w-64"
                    >
                      <div
                        className="pointer-events-none absolute inset-y-0 left-0 bg-red-600/15 transition-[width] duration-75"
                        style={{ width: `${sealProgress}%` }}
                      />
                      <div
                        className="pointer-events-none flex items-center gap-1.5 transition-transform duration-75"
                        style={{ transform: `translateX(${sealProgress * 1.55}px)` }}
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
                      aria-label={`Buka kotak nomor ${selectedSlot} ${currentSeries.boxTitle}`}
                      className={`group relative block overflow-hidden rounded-xl border-2 bg-zinc-100 p-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-wait ${
                        isBusy ? 'border-red-500' : 'border-zinc-300 hover:border-red-500'
                      }`}
                    >
                      <div className="relative h-52 w-52 overflow-hidden rounded-lg bg-zinc-900 sm:h-60 sm:w-60">
                        <img
                          src={currentSeries.boxImage}
                          alt={currentSeries.boxTitle}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                          style={{
                            opacity: tilt.active ? 0.28 : 0,
                            background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255,255,255,0.85), transparent 58%)`,
                          }}
                        />
                        <span className="absolute bottom-2 right-2 rounded-md border border-zinc-700 bg-zinc-950/85 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
                          {currentSeries.priceFormatted}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Responsive Floor Shadow */}
                  <div
                    aria-hidden="true"
                    className={`mt-3 h-3 w-40 rounded-full bg-zinc-900/20 blur-[3px] transition-transform duration-150 ${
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

                {/* Box Title + Single Primary CTA + Secondary Tokopedia Link */}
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
                          ? `Mengocok Kotak #${selectedSlot}...`
                          : phase === 'popping'
                            ? 'Membuka Segel!'
                            : `Buka Kotak #${selectedSlot}`}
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
                </div>
              </div>
            ) : (
              /* Case C: Revealed Collectible Card */
              pulledItem && (
                <div className="animate-reveal-enter grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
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
                      } ${
                        pulledItem.rarity === 'SECRET_CHASE' ? 'border-red-500' : 'border-zinc-200'
                      }`}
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
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`animate-badge-pop inline-block rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                            pulledItem.rarity === 'SECRET_CHASE'
                              ? 'border-red-300 bg-red-50 text-red-700'
                              : 'border-zinc-200 bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {pulledItem.rarityLabel}
                        </span>
                        <span className="font-mono text-xs font-medium tabular-nums text-zinc-500">
                          Dari Kotak #{selectedSlot}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-zinc-950">
                        {pulledItem.characterName}
                      </h2>
                      <p className="text-xs font-medium text-zinc-500">{pulledItem.series}</p>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-600">
                      {pulledItem.description}
                    </p>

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

                    {/* Actions: 1 Primary CTA + Secondary Actions */}
                    <div className="flex flex-wrap gap-2.5">
                      {unopenedCount > 0 ? (
                        <button
                          type="button"
                          onClick={handlePickAnotherBox}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-red-700 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Pilih Kotak Lainnya</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRestockTray}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-red-700 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        >
                          <RefreshCw className="h-4 w-4" />
                          <span>Isi Ulang Tray Baru</span>
                        </button>
                      )}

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
              )
            )}
          </div>
        </section>

        {/* RIGHT COLUMN (5/12): Collector's Shelf & Recent Pulls */}
        <aside className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-5">
          {/* Shelf Header & Completion Progress */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-zinc-950">Album Koleksi</h2>
                <p className="font-mono text-xs tabular-nums text-zinc-500">
                  {ownedUniqueCount}/{currentSeries.pool.length} Terkumpul ({completionPct}%)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playTabSwitch();
                    setPeekAll((prev) => !prev);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  {peekAll ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{peekAll ? 'Sembunyikan' : 'Intip Isi'}</span>
                </button>

                {seriesTotalPulls > 0 && (
                  <button
                    type="button"
                    onClick={handleResetCollection}
                    disabled={isBusy}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-600 transition-colors duration-150 hover:border-red-300 hover:text-red-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-red-600 transition-all duration-300 ease-out"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* Collectible Lineup List */}
          <div className="divide-y divide-zinc-100">
            {currentSeries.pool.map((item) => {
              const ownedCount = seriesCollection[item.id] || 0;
              const isUnlocked = ownedCount > 0;
              const showClear = isUnlocked || peekAll;
              const isSecret = item.rarity === 'SECRET_CHASE';

              return (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border ${
                        showClear
                          ? currentSeries.imageFit === 'contain'
                            ? 'border-zinc-200 bg-zinc-950 p-0.5'
                            : 'border-zinc-200 bg-white'
                          : 'border-zinc-200 bg-zinc-100'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={showClear ? item.characterName : 'Karakter Misteri'}
                        className={`h-full w-full ${
                          currentSeries.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                        } ${showClear ? '' : 'opacity-15 brightness-0'}`}
                      />
                      {!showClear && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-zinc-500"
                        >
                          ?
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900">
                        {showClear ? item.characterName : 'Karakter Misteri'}
                      </p>
                      <p className="font-mono text-xs text-zinc-500">{item.rarityLabel}</p>
                    </div>
                  </div>

                  {isUnlocked ? (
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        isSecret
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-zinc-200 bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      Terkumpul · x{ownedCount}
                    </span>
                  ) : (
                    <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                      Belum dapat
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Recent Pulls Footer */}
          <div className="space-y-2.5 border-t border-zinc-200 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-900">
                Tarikan Terakhir ({currentSeries.shortLabel})
              </span>
              <span className="font-mono text-xs tabular-nums text-zinc-500">
                {seriesTotalPulls}x buka
              </span>
            </div>

            {seriesRecentPulls.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Pilih kotak di tray kiri lalu buka untuk mengisi album koleksimu.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {seriesRecentPulls.map((entry) => {
                  const isSecret = entry.item?.rarity === 'SECRET_CHASE';
                  return (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-1.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isSecret ? 'bg-red-600' : 'bg-zinc-400'
                          }`}
                        />
                        <span className="shrink-0 font-mono font-semibold tabular-nums text-zinc-500">
                          #{entry.slotNumber}
                        </span>
                        <span className="truncate font-medium text-zinc-800">
                          {entry.item?.characterName}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 font-mono text-[11px] ${
                          isSecret ? 'font-semibold text-red-600' : 'text-zinc-500'
                        }`}
                      >
                        {isSecret ? 'Secret' : 'Dapat'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
