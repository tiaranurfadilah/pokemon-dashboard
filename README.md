# ⚡ PokéDash - Premium Command Center & Kanto Pokédex Dashboard

PokéDash adalah aplikasi dashboard intelijen dan pusat komando pertarungan interaktif berbasis web modern yang mensinkronisasikan data langsung dari **PokeAPI**. Didesain dengan estetika premium bercorak gelap (*dark neon glassmorphism*), transisi animasi mikro yang mulus, dan fitur gameifikasi yang mendalam untuk memberikan pengalaman pengguna tingkat tinggi (*Juicy UX*).

Proyek ini dibangun untuk memenuhi kriteria penugasan pengembangan dashboard berbasis data API pihak ketiga dengan standar penilaian **A (90-100)**.

---

## 📋 Tabel Ketentuan Tugas & Status Implementasi

| No | Ketentuan Tugas | Status | Penjelasan Implementasi |
| :---: | :--- | :---: | :--- |
| **1** | **Mengambil data minimal 2 endpoint berbeda** | **YA (100%)** | Mengintegrasikan **3 endpoint berbeda** dari PokeAPI:<br>1. List Endpoint: `https://pokeapi.co/api/v2/pokemon?limit=151` (mengambil indeks dasar)<br>2. Detail Endpoint: `https://pokeapi.co/api/v2/pokemon/{id}` (detail stat, jurus, ability)<br>3. Species Endpoint: `https://pokeapi.co/api/v2/pokemon-species/{id}` (fetch deskripsi taktis secara asinkron saat modal dibuka). |
| **2** | **Menampilkan data dalam bentuk card/grid (bukan tabel)** | **YA (100%)** | Menampilkan basis data Pokémon dalam bentuk **Card Grid Interaktif** dengan efek *glowing border* yang warnanya menyesuaikan secara dinamis dengan tipe elemen utama Pokémon tersebut (misal: merah menyala untuk Fire, biru cyan untuk Water, hijau daun untuk Grass). |
| **3** | **Memiliki fitur pencarian (search)** | **YA (100%)** | Menyediakan bilah pencarian responsif instan (*instant live search*) di halaman Pokédex Utama serta di dalam Modal Pemilihan Skuad untuk mempermudah filter nama atau ID angka Pokémon. |
| **4** | **Memiliki fitur filter (berdasarkan kategori)** | **YA (100%)** | Fitur filter tipe elemen (18 jenis tipe Pokémon lengkap dengan nama translasi Indonesia) serta pengurutan data (*Sorting*) berdasarkan: Nomor Indeks, Nama (A-Z/Z-A), Total Stat Dasar (BST), Kelincahan (Speed), dan Daya Serang (Attack). |
| **5** | **Ada loading state dan error handling** | **YA (100%)** | 1. **Loading State:** Bar kemajuan pengunduhan data real-time berkilau (*spinning & progress bar* dengan indikator persentase 0-100%).<br>2. **Error Handling:** Deteksi kegagalan koneksi jaringan dengan tampilan visual *Error Screen* yang menarik beserta tombol **Ulangi Sinkronisasi** (Refresh/Retry). |
| **6** | **Responsif (mobile friendly)** | **YA (100%)** | Menggunakan CSS Media Queries modern untuk adaptasi tata letak:<br>- **Desktop (>1024px):** Menu sidebar penuh + konten 4-grid.<br>- **Tablet (768px-1024px):** Sidebar menciut menjadi ikon mini untuk efisiensi ruang.<br>- **Mobile (<768px):** Grid reflow vertikal satu kolom penuh yang sangat nyaman diakses lewat satu genggaman jari jempol ponsel cerdas. |
| **7** | **Menggunakan Tailwind CSS atau CSS Module** | **YA (100%)** | Berhasil mengintegrasikan **Tailwind CSS v4** dengan modul bundler Vite dan PostCSS. Konfigurasi cerdas dibuat dengan menonaktifkan *Preflight Tailwind* (`preflight: false`) guna mengawinkan kegunaan kelas utilitas instan Tailwind CSS dengan keindahan gaya kustom premium Vanilla CSS yang sudah terpasang. |

---

## ✨ Fitur Tambahan & Eksklusif (Kriteria Penilaian A/Istimewa)

Untuk melampaui ekspektasi standar, aplikasi ini dilengkapi fitur komersial & interaksi lanjutan berikut:
1. **Arena Simulasi Pertarungan (Turn-Based Battle Arena):**
   Pengguna dapat membandingkan 2 Pokémon pilihan secara berdampingan (Alpha vs Beta) dan memicu pertarungan otomatis turn-based yang dilengkapi dengan *HP bar*, *combat logs*, dan visualisasi serangan kritis (*critical hits*).
2. **Sistem Koin Pelatih & Toko Berry (PokéCoins & Berry Nutrition Shop):**
   Setiap memenangkan pertarungan di Arena, Anda mendapat **+150 PokéCoins**. Koin dapat dibelanjakan di Toko Berry untuk membeli varian Berry (Oran, Cheri, Rawst, Pecha) guna meningkatkan status HP, Attack, Defense, atau Speed Pokémon Skuad Anda secara **permanen** (tersimpan di *Local Storage*!).
3. **Penyusun Skuad Impian (Dream Team Builder - Max 6 Slots):**
   Fitur untuk merakit formasi 6 Pokémon bertarung. Dilengkapi dengan **kalkulator analitik otomatis** untuk menghitung rata-rata HP, Attack, Defense, Speed, total berat skuad, serta cakupan keragaman elemen tipe tim untuk strategi anti-counter.
4. **Panduan Pengguna Interaktif (Trainer Onboarding & Quick Tour):**
   Tersedia widget panduan 4 tahapan alur di halaman depan, serta **Pusat Bantuan Detail** yang interaktif agar pengguna awam dapat memahami cara bermain PokéDash secara instan.
5. **Dua Mode Protokol Cahaya (Dark & Light Mode Switcher):**
   Dukungan penuh perpindahan tema gelap neon futuristik ke tema terang minimalis berkelas demi kenyamanan membaca di berbagai kondisi pencahayaan.

---

## 🛠️ Teknologi & Libs yang Digunakan

- **Core Framework:** React 19 & React DOM
- **Build Tool:** Vite 8 (Ultra-fast HMR)
- **Styling Compiler:** Tailwind CSS v4 & PostCSS 8 (Autoprefixer)
- **Icons Library:** Lucide React (Ikon SVG bersih & minimalis)
- **Persistence:** Local Storage API (menyimpan data koin pelatih, tema, & modifikasi status stat skuad)

---

## 🚀 Panduan Instalasi & Menjalankan Proyek Secara Lokal

Pastikan Anda telah memasang [Node.js](https://nodejs.org/) di komputer Anda.

### 1. Klon Repositori & Masuk ke Direktori
```bash
git clone https://github.com/USERNAME/pokemon-dashboard.git
cd pokemon-dashboard
```

### 2. Pasang Dependensi
```bash
npm install
```

### 3. Jalankan Server Pengembangan (Lokal)
```bash
npm run dev
```
Buka browser Anda dan akses `http://localhost:5173`.

### 4. Build Bundel Produksi
```bash
npm run build
```
Hasil kompilasi siap-produksi yang teroptimasi akan tersimpan di direktori `/dist`.

---

## 📝 Format Pengumpulan Tugas

- **Link GitHub Repository:** `https://github.com/YOUR_GITHUB_USERNAME/pokemon-dashboard`
- **Link Deployment (Netlify/Vercel):** `https://pokemon-dashboard-yourname.vercel.app`
- **Video Demo Aplikasi:** *[Masukkan link video demo minimal 5 menit]*

---

*Dibuat dengan 💖 dan dedikasi penuh oleh **Pelatih Red - Juara Liga Kanto**.*
