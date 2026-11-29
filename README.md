# Rickiest Toys & Hobby Shop Website

> **Interactive Experience Hub & Pop-Up Mall Exhibition Companion**  
> *Case Project Multimedia — Program Studi Sistem Informasi, Fakultas Ilmu Komputer, Universitas Sriwijaya (2026)*

🌐 **Live Demo:** https://rickiest-toys-palembang.netlify.app/

---

## Ringkasan Proyek

Aplikasi web multimedia interaktif ini dikembangkan untuk mitra UMKM **Rickiest Toys and Hobby Shop** (Jl. AKBP H.M. Amin No. 423/29, 18 Ilir, Palembang). Website ini menjembatani toko fisik dengan pameran *pop-up* di pusat perbelanjaan Palembang (Palembang Icon Mall) dengan menggabungkan teks, grafis produk HD, audio (efek suara programatik), video dokumentasi MP4, dan animasi interaktif mengikuti metodologi **Luther-Sutopo (1994, 2003)**.

### Fitur Utama
- **Beranda (`F-01`)**: Hero showcase produk HD dengan efek *3D parallax* dan 3 mode fokus, 3 kartu *Koleksi Unggulan* interaktif, serta pemutar video dokumentasi toko & komunitas (`MP4` native).
- **Virtual Blind Box Gacha (`F-02`)**: Simulasi *unboxing* 2 kolom dengan *tray* 6-slot, 3 seri koleksi (*Blokees Ultraman Vol. 12*, *Blokees Minions Jelly Factory*, *Yu-Gi-Oh! OCG SUDA*), animasi pembukaan 4 tahap, serta **Album Koleksi** yang tersimpan di `localStorage`.
- **Event Radar Mall Palembang (`F-03`)**: Peta denah SVG interaktif Palembang Icon Mall dengan 3 pilihan rute akses beranimasi (*Akses Timur*, *Parkiran Bawah*, *Pintu Utama*), panduan langkah demi langkah, dan daftar jadwal event pameran.
- **Katalog & Kontak Toko (`F-04`)**: Katalog 12 produk dengan filter kategori, pencarian *real-time*, modal inspeksi detail produk, serta tombol *Direct CTA* ke Tokopedia resmi dan WhatsApp toko.
- **Audio & Backdrop Global**: Efek suara interaktif (Web Audio API) pada setiap interaksi dan latar belakang kanvas (*Canvas 2D API*) dengan 30 motif bertema hobi yang responsif terhadap kursor.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Audio & Grafis**: Web Audio API (`src/utils/sfx.js`), Canvas 2D API (`AmbientHobbyBackdrop.jsx`), Inline SVG
- **Tipografi**: Plus Jakarta Sans & JetBrains Mono
- **Deployment**: GitHub & Netlify (`rickiest-toys-palembang.netlify.app`)

---

## Struktur Folder

```text
├── public/
│   ├── images/
│   │   ├── fb/          # Foto dokumentasi komunitas & event
│   │   ├── gacha/       # Foto varian figur & kartu blind box
│   │   ├── hero/        # Aset produk HD untuk hero showcase
│   │   └── tokped/      # Foto 12 produk katalog
│   └── videos/          # Video dokumentasi toko (MP4)
├── src/
│   ├── components/      # Komponen UI tiap bagian (F-01 s.d. F-04)
│   ├── data/            # Data terpusat toko, produk, gacha, dan event (mockData.js)
│   ├── utils/           # Generator efek suara Web Audio API (sfx.js)
│   ├── App.jsx          # Root aplikasi dan navigasi utama
│   ├── index.css        # Design tokens Tailwind CSS v4 dan animasi
│   └── main.jsx         # Entry point React
├── docs/                # Dokumen perancangan (PRD/SRS, Design System, ERD, API Contract)
├── index.html
├── netlify.toml
├── package.json
└── vite.config.js
```

---

## Cara Menjalankan Secara Lokal

Pastikan **Node.js** (v18+) dan **npm** sudah terpasang:

```bash
# 1. Install dependencies
npm install

# 2. Jalankan development server
npm run dev

# 3. Build untuk produksi
npm run build
```

Buka `http://localhost:5173` di browser setelah menjalankan `npm run dev`.

---

## Informasi Akademik

- **Mata Kuliah**: Multimedia (Case Project)
- **Program Studi**: Sistem Informasi, Fakultas Ilmu Komputer, Universitas Sriwijaya
- **Dosen Pengampu**: Mukhlis Febriady, S.Si., M.Kom.
- **Mitra Usaha**: Rickiest Toys and Hobby Shop (Palembang)
