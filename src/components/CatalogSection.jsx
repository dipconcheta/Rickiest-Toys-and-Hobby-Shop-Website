import { useEffect, useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { PRODUCTS, STORE_INFO } from '../data/mockData';
import { sfx } from '../utils/sfx';
import { TokopediaLogo, WhatsAppLogo } from './BrandLogos';

const CATEGORIES = [
  { id: 'all', label: `Semua (${PRODUCTS.length})` },
  { id: 'blind-box', label: 'Blind Box & Figur' },
  { id: 'model-kits', label: 'Model Kits' },
  { id: 'tcg', label: 'Official TCG' },
];

function ProductCard({ product, index, onQuickInspect, buildWhatsappUrl }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 8,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <article
      style={{
        '--stagger-delay': `${Math.min(index * 35, 280)}ms`,
        transform: tilt.active
          ? `perspective(850px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-2px)`
          : undefined,
        transition: tilt.active
          ? 'transform 90ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms ease-out'
          : 'transform 240ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms ease-out',
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="animate-cascade-in group flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white hover:border-zinc-300"
    >
      <div>
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onQuickInspect(product);
          }}
          aria-label={`Lihat detail gambar ${product.name}`}
          className="relative block aspect-square w-full overflow-hidden border-b border-zinc-200 bg-zinc-50 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-250 group-hover:scale-[1.04]"
          />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white/95 px-2 py-1 text-[11px] font-semibold text-zinc-800 opacity-0 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 sm:translate-y-1">
            <Eye className="h-3 w-3 text-red-600" />
            <span>Intip Box</span>
          </span>
        </button>

        <div className="space-y-2 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-700">
              {product.badge}
            </span>
            <span className="font-mono text-sm font-bold tabular-nums text-red-600">
              {product.priceFormatted}
            </span>
          </div>

          <h2 className="line-clamp-2 text-sm font-bold leading-snug text-zinc-950 sm:text-base">
            {product.name}
          </h2>
          <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600">
            {product.description}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-zinc-200 p-3.5 sm:p-4">
        <a
          href={buildWhatsappUrl(product.name)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800 transition-all duration-150 hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-800 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <WhatsAppLogo className="h-4 w-4 shrink-0" />
          <span>WhatsApp</span>
        </a>
        <a
          href={product.tokopediaUrl || STORE_INFO.tokopediaUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800 transition-all duration-150 hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-emerald-800 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <TokopediaLogo className="h-4 w-4 shrink-0" />
          <span>Tokopedia</span>
        </a>
      </div>
    </article>
  );
}

export function CatalogSection({ initialCategory = 'all' }) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectProduct, setInspectProduct] = useState(null);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (!inspectProduct) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setInspectProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectProduct]);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchCat = selectedCategory === 'all' || product.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  const buildWhatsappUrl = (productName) => {
    const message = `Halo Rickiest Toys Palembang, saya ingin membeli ${productName}. Apakah stok tersedia?`;
    return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="min-w-0 space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
          Katalog Produk ({PRODUCTS.length} Item)
        </h1>
        <p className="max-w-prose text-sm text-zinc-600">
          Koleksi resmi dari etalase Tokopedia Rickiest Toys Palembang. Klik foto produk untuk
          inspeksi kemasan lebih dekat.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sfx.playTabSwitch();
                  setSelectedCategory(cat.id);
                }}
                className={`min-h-[44px] rounded-lg border px-3.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                  isActive
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Blokees, Gundam, Yu-Gi-Oh!..."
            aria-label="Cari produk katalog"
            className="min-h-[44px] w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="animate-view-enter flex flex-col items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-zinc-900">
            Produk dengan kata kunci tersebut tidak ditemukan.
          </p>
          <p className="text-xs text-zinc-500">
            Coba ubah kategori atau hapus kata kunci pencarian untuk melihat seluruh koleksi.
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.playTabSwitch();
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="mt-1 inline-flex min-h-[44px] items-center rounded-lg bg-red-600 px-4 text-xs font-semibold text-white transition-all hover:bg-red-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div
          key={`${selectedCategory}-${searchQuery}`}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
        >
          {filteredProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onQuickInspect={setInspectProduct}
              buildWhatsappUrl={buildWhatsappUrl}
            />
          ))}
        </div>
      )}

      {/* Progressive Disclosure: Quick-Inspect Modal (Mobile Bottom Sheet / Desktop Centered Modal) */}
      {inspectProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={inspectProduct.name}
          onClick={() => setInspectProduct(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-reveal-enter relative w-full max-w-xl overflow-hidden rounded-xl border border-zinc-200 bg-white"
          >
            <button
              type="button"
              onClick={() => setInspectProduct(null)}
              aria-label="Tutup pratinjau produk"
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-white/95 text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="aspect-square bg-zinc-100 sm:col-span-6">
                <img
                  src={inspectProduct.image}
                  alt={inspectProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:col-span-6">
                <div className="space-y-2">
                  <span className="inline-block rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-700">
                    {inspectProduct.badge}
                  </span>
                  <h2 className="text-base font-bold leading-snug text-zinc-950">
                    {inspectProduct.name}
                  </h2>
                  <p className="font-mono text-lg font-extrabold tabular-nums text-red-600">
                    {inspectProduct.priceFormatted}
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-600">
                    {inspectProduct.description}
                  </p>
                </div>

                {/* Single Primary CTA inside Modal + 1 Secondary Action */}
                <div className="space-y-2 pt-2">
                  <a
                    href={inspectProduct.tokopediaUrl || STORE_INFO.tokopediaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white transition-all duration-150 hover:bg-red-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <TokopediaLogo className="h-4 w-4 shrink-0" />
                    <span>Beli di Tokopedia Resmi</span>
                  </a>
                  <a
                    href={buildWhatsappUrl(inspectProduct.name)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-800 transition-all duration-150 hover:bg-zinc-50 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <WhatsAppLogo className="h-4 w-4 shrink-0" />
                    <span>Tanya Stok via WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
