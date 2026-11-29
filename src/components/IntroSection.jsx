import { useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Play } from 'lucide-react';
import { FACEBOOK_VIDEOS, HOBBY_PILLARS, STORE_INFO } from '../data/mockData';
import { sfx } from '../utils/sfx';

const HERO_SLIDES = [
  {
    id: 'store-cover',
    tabLabel: 'Toko Fisik',
    caption: 'Card Game · Board Game · Model Kit',
    tag: 'PALEMBANG',
    image: '/images/fb/fb-cover.jpg',
    alt: 'Rickiest Toys and Hobby Shop Palembang Cover',
  },
  {
    id: 'tokped-gacha',
    tabLabel: 'Box Gacha Asli',
    caption: 'Blokees Ultraman Vol. 12 · Segel Resmi',
    tag: 'RP 80.000',
    image: '/images/tokped/blokees-ultraman-v12.jpg',
    alt: 'Kotak Gacha Blokees Ultraman Galaxy Version 12 Asli Tokopedia',
  },
  {
    id: 'tcg-arena',
    tabLabel: 'Arena TCG',
    caption: 'Turnamen Rutin Yu-Gi-Oh! · Pokémon · One Piece',
    tag: '4X SEPEKAN',
    image: '/images/fb/fb-pokemon-players.jpg',
    alt: 'Suasana Turnamen Komunitas TCG di Rickiest Toys Palembang',
  },
];

export function IntroSection({ onNavigate }) {
  const [selectedVideoId, setSelectedVideoId] = useState(FACEBOOK_VIDEOS[0].id);
  const [showEmbed, setShowEmbed] = useState(false);
  const [heroSlideId, setHeroSlideId] = useState(HERO_SLIDES[0].id);

  // Magnetic button offset state (design-dna cursor_effects: magnetic-buttons)
  const [magnetOffset, setMagnetOffset] = useState({ x: 0, y: 0 });
  const ctaRef = useRef(null);

  const activeVideo =
    FACEBOOK_VIDEOS.find((v) => v.id === selectedVideoId) || FACEBOOK_VIDEOS[0];
  const activeSlide = HERO_SLIDES.find((s) => s.id === heroSlideId) || HERO_SLIDES[0];

  const handleSelectVideo = (videoId) => {
    sfx.playTabSwitch();
    setSelectedVideoId(videoId);
    setShowEmbed(false);
  };

  const handleMagnetMove = (e) => {
    if (!ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setMagnetOffset({
      x: Math.max(-6, Math.min(6, dx * 0.14)),
      y: Math.max(-4, Math.min(4, dy * 0.18)),
    });
  };

  const handleMagnetLeave = () => {
    setMagnetOffset({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-7">
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Pusat Hobi, Model Kit, Blind Box &amp; Card Game di Palembang.
          </h1>

          <p className="max-w-prose text-sm leading-relaxed text-zinc-600 sm:text-base">
            Selamat datang di <strong className="font-semibold text-zinc-900">{STORE_INFO.name}</strong>.
            Temukan koleksi resmi Blokees, Bandai Gunpla, Blind Box, dan komunitas turnamen mingguan
            Pokémon, One Piece, Ultraman, serta Yu-Gi-Oh! di Palembang.
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            {/* Single Primary CTA with Magnetic Proximity Pull & Tactile Press */}
            <button
              ref={ctaRef}
              type="button"
              onPointerMove={handleMagnetMove}
              onPointerLeave={handleMagnetLeave}
              onClick={() => onNavigate('gacha')}
              style={{
                transform: `translate(${magnetOffset.x}px, ${magnetOffset.y}px)`,
                transition:
                  magnetOffset.x === 0 && magnetOffset.y === 0
                    ? 'transform 260ms var(--ease-playful), background-color 150ms ease-out'
                    : 'transform 70ms ease-out, background-color 150ms ease-out',
              }}
              className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
            >
              <span>Coba Blind Box Asli</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('radar')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 transition-all duration-150 hover:border-zinc-400 hover:bg-zinc-50 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <span>Denah &amp; Jadwal Pameran</span>
            </button>
          </div>
        </div>

        {/* Interactive Hero Showcase Switcher */}
        <div className="min-w-0 lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
              <img
                key={activeSlide.id}
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="animate-view-enter h-full w-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-zinc-200 px-4 py-2.5 text-xs">
              <span className="truncate font-semibold text-zinc-800">{activeSlide.caption}</span>
              <span className="shrink-0 font-mono font-semibold tabular-nums text-red-600">
                {activeSlide.tag}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Pratinjau suasana toko dan koleksi"
              className="grid grid-cols-3 gap-1 border-t border-zinc-200 bg-zinc-50 p-1.5"
            >
              {HERO_SLIDES.map((slide) => {
                const isSelected = slide.id === activeSlide.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      sfx.playTabSwitch();
                      setHeroSlideId(slide.id);
                    }}
                    className={`min-h-[38px] truncate rounded-md px-2 text-[11px] font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                      isSelected
                        ? 'border border-red-200 bg-white text-red-700'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {slide.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Koleksi Unggulan Grid with 1/3 Stagger & Follow-Through Arrow */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-zinc-950 sm:text-xl">Koleksi Unggulan</h2>
          <p className="text-sm text-zinc-600">
            Lini produk unggulan di toko fisik dan booth pameran mall Palembang.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HOBBY_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.id}
              style={{ '--stagger-delay': `${idx * 65}ms` }}
              className="animate-cascade-in group flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300"
            >
              <div className="space-y-2">
                <span className="inline-block font-mono text-xs font-semibold text-red-600">
                  {pillar.metric}
                </span>
                <h3 className="text-base font-bold text-zinc-950">{pillar.title}</h3>
                <p className="text-sm leading-relaxed text-zinc-600">{pillar.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog', pillar.slug)}
                className="inline-flex min-h-[44px] items-center gap-1.5 self-start text-xs font-semibold text-zinc-800 transition-colors duration-150 group-hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                <span>Lihat Katalog</span>
                {/* Disney Principle #5: Trailing child follow-through (50ms delay) */}
                <ArrowRight className="h-3.5 w-3.5 transition-transform delay-50 duration-200 group-hover:translate-x-1.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Real Facebook Videos & Reels Showcase */}
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-video bg-zinc-950 lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
            {showEmbed ? (
              <iframe
                title={activeVideo.title}
                src={activeVideo.embedUrl}
                className="h-full w-full border-0"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div key={activeVideo.id} className="animate-view-enter relative h-full w-full">
                <img
                  src={activeVideo.thumbnail}
                  alt={activeVideo.title}
                  className="h-full w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/35 p-4">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setShowEmbed(true);
                    }}
                    aria-label={`Putar video ${activeVideo.title}`}
                    className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white transition-all duration-150 hover:scale-[1.03] hover:bg-red-500 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:min-h-[52px] sm:px-6 sm:text-sm"
                  >
                    <Play className="h-4 w-4 fill-current transition-transform duration-150 group-hover:scale-110" />
                    <span>Putar Video Facebook</span>
                  </button>
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-zinc-950/85 px-4 py-2.5 text-xs text-zinc-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{activeVideo.title}</span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-400">
                      {activeVideo.duration}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-5 p-4 sm:p-6 lg:col-span-5">
            <div className="space-y-3">
              <span className="inline-block font-mono text-xs font-semibold uppercase tracking-wider text-red-600">
                Video Asli Facebook · @TheRickiest
              </span>
              <h2 className="text-lg font-bold text-zinc-950 sm:text-xl">{activeVideo.title}</h2>
              <p className="text-sm leading-relaxed text-zinc-600">{activeVideo.caption}</p>
              <a
                href={activeVideo.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800"
              >
                <span>Buka langsung di Facebook</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="space-y-2 border-t border-zinc-200 pt-4">
              <p className="text-xs font-semibold text-zinc-500">Pilih video dokumentasi:</p>
              <div className="flex flex-col gap-2">
                {FACEBOOK_VIDEOS.map((vid) => {
                  const isCurrent = vid.id === activeVideo.id;
                  return (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => handleSelectVideo(vid.id)}
                      className={`flex min-h-[44px] min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                        isCurrent
                          ? 'border-red-300 bg-red-50 text-red-700'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950'
                      }`}
                    >
                      <span className="truncate">{vid.title}</span>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                        {vid.duration.split('·')[0].trim()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
