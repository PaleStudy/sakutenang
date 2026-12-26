# SakuTenang — Personal Finance, Savings & Cashflow Tracker

Aplikasi web pencatatan, tabungan, dan alur keuangan pribadi bergaya Bento Grid yang tenang dan responsif, dirancang dengan struktur React + Vite modular siap deploy ke GitHub, Vercel, dan Supabase. Dilengkapi koneksi database cloud, alur login aman, dan asisten saran keuangan interaktif berbasis AI yang menganalisis kebiasaan belanja Anda.

## User Review & Critical Decisions

> [!IMPORTANT]
> Keputusan di bawah ini dirangkum dari pilihan Anda pada tahap klarifikasi. Mohon tinjau catatan mengenai **koneksi cloud dan autentikasi** sebelum menekan **Proceed**.

- **Struktur Proyek (Terkonfirmasi):** Aplikasi dibangun sebagai proyek **React + Vite + TypeScript modular** yang bersih dan terorganisasi (bukan satu file HTML tunggal), dilengkapi konfigurasi deploy Vercel, skema SQL migrasi Supabase, dan panduan langkah demi langkah untuk impor ke GitHub serta integrasi Vercel & Supabase.
- **Tema Visual (Terkonfirmasi):** Menggunakan palet **Pastel Sky & Mint lembut** yang sejuk dan nyaman dipandang lama, dengan kontras teks tinggi agar nominal Rupiah tetap mudah dibaca pada siang maupun malam hari.
- **Koneksi Cloud & Login (Perlu Perhatian):**
  - Pada tahap eksekusi di AI Studio, saya akan memunculkan konfirmasi aktivasi **Cloud SQL (PostgreSQL)** sebagai database cloud aktif (menggunakan Drizzle ORM, kompatibel secara konsep dengan PostgreSQL pada Supabase).
  - Untuk keamanan akses cloud di lingkungan AI Studio, Cloud SQL terintegrasi dengan **Firebase Auth (Google Login)** sekaligus mendukung **alur Login ID & Password** yang Anda minta (dengan kata sandi terenkripsi aman `scrypt` di server PostgreSQL dan sesi berbasis token di memori). Saat Anda mengekspor proyek ke **Supabase + Vercel**, panduan juga menjelaskan cara menyambungkannya ke Supabase Auth & PostgreSQL.
- **Saran Keuangan AI (Terkonfirmasi):** Fitur saran interaktif berjalan melalui rute server khusus (menggunakan model `gemini-helium` melalui `@google/genai` tanpa memerlukan kunci API di sisi browser). AI akan membaca ringkasan arus kas, kategori belanja terbesar, sisa anggaran, dan progres target tabungan Anda untuk memberi analisis kebiasaan yang relevan serta menjawab pertanyaan tindak lanjut.

> [!NOTE]
> Saat pertama kali dijalankan setelah disetujui, aplikasi akan mengisi akun Anda dengan **data contoh realistis dalam Bahasa Indonesia** (14 transaksi, 4 dompet, 3 target tabungan, dan 5 pos anggaran) agar seluruh grafik dan kartu Bento langsung hidup. Anda dapat menghapus atau mengatur ulang data contoh kapan saja melalui tombol **Reset Data Contoh**.

---

## 1. Overview & Core Concept

- **Apa yang Dilakukan:** Membantu pengguna mencatat pemasukan, pengeluaran, dan transfer antar-dompet secara akurat; memantau kekayaan bersih dan arus kas bulanan; menghitung kebutuhan setoran tabungan bulanan secara otomatis; menjaga disiplin anggaran per kategori; serta berkonsultasi mengenai kebiasaan finansial melalui saran AI interaktif.
- **Target Pengguna:** Pengguna pribadi (pekerja, freelancer, atau mahasiswa di Indonesia) yang menginginkan pencatatan keuangan harian yang rapi, ringan diakses dari ponsel dengan satu tangan, namun tetap kaya wawasan ketika dibuka di laptop.
- **Nilai Utama:** Pengalaman pencatatan bebas distraksi dengan ketepatan matematis (transfer antar-dompet tidak pernah menggelembungkan total pemasukan atau pengeluaran), keamanan penyimpanan cloud, dan kejelasan arah tabungan dalam sekali pandang.

---

## 2. User Experience & Visual Design

### Alur Pengguna Utama

1. **Halaman Masuk (Login & Daftar ID/Password):** Tampilan bersih bergaya editorial pastel dengan form ID/Username & Password yang ringkas, dukungan tombol masuk cepat akun cloud (Google), serta tab beralih ke pembuatan akun baru tanpa langkah berbelit.
2. **Dashboard (Ringkasan Bento Grid 12 Kolom):**
   - **Kekayaan Bersih & Saldo Utama (6 kolom):** Total aset bersih (Aset − Utang), tombol mata untuk menyembunyikan/menampilkan nominal (mode privasi), serta ringkasan Pemasukan vs Pengeluaran bulan ini.
   - **Rincian Multi-Dompet (6 kolom):** Deretan dompet ringkas (Kas Tunai, Rekening Bank Utama, E-Wallet, Tabungan Terkunci) lengkap dengan aksi cepat **Transfer Antar-Dompet**.
   - **Grafik Arus Kas (8 kolom):** Grafik interaktif (pilihan rentang 6 bulan terakhir atau 30 hari terakhir) membandingkan pemasukan dan pengeluaran dengan tooltip Rupiah presisi.
   - **Porsi Pengeluaran Terbesar (4 kolom):** Grafik donat 4 kategori belanja teratas bulan ini beserta persentasenya.
   - **Progress Target Tabungan (5 kolom):** 3 target prioritas (Dana Darurat, Liburan, Gadget) dengan progress bar visual, nominal terkumpul vs target, dan tombol **+ Setor**.
   - **Transaksi Terakhir & Pengingat Tagihan (7 kolom):** 5 transaksi terbaru dengan penanda kategori rapi serta pengingat tagihan yang jatuh tempo dalam 7 hari ke depan.
3. **Transaksi (Alur Kas):**
   - Modal/drawer input cepat (otomatis menjadi bottom sheet di layar ponsel) untuk **Pemasukan**, **Pengeluaran**, dan **Transfer Antar-Dompet**, dengan pemformatan titik ribuan Rupiah otomatis.
   - Tab filter tipe transaksi, pencarian kata kunci, filter dompet/kategori, edit & hapus transaksi (saldo dompet otomatis terhitung ulang), serta tombol **Ekspor ke CSV**.
4. **Tabungan & Goals:**
   - Pembuatan target baru (nama target, nominal tujuan, tenggat waktu, dompet penyimpanan).
   - Kalkulator otomatis per kartu: *"Butuh menabung Rp X / bulan untuk mencapai target tepat waktu"*.
   - Aksi setor cepat dan riwayat setoran khusus per target.
5. **Anggaran (Budgeting):**
   - Pengaturan batas anggaran bulanan untuk 5 pos utama (Makan & Minum, Transportasi, Tagihan, Belanja, Hiburan).
   - Indikator visual berlapis (warna disertai label teks demi aksesibilitas): Hijau/Mint **Aman** (<75%), Kuning/Amber **Mendekati Limit** (75%–99%), Merah/Rose **Melebihi Anggaran** (≥100%).
6. **Dompet, Laporan & Panduan Deploy:**
   - Kelola daftar dompet (tambah/edit jenis akun: Tunai, Bank, E-Wallet, Investasi/Deposito).
   - Ringkasan Arus Kas Bersih (*Net Cashflow*) bulanan dan Rasio Tabungan (*Savings Rate %*).
   - Akses panel **Saran AI** interaktif dan ringkasan **Panduan Ekspor GitHub, Vercel & Supabase**.

### Identitas Visual & Tema (Pastel Sky & Mint)

- **Arah Estetika:** *Calm Pastel Sanctuary* — bersih, lapang, minim garis tegas, tanpa dekorasi berlebihan, tanpa kapsul/pill pada teks metadata statis, dan fokus penuh pada keterbacaan angka keuangan.
- **Distribusi Warna (60–30–10):**
  - *Kanvas Dominan (60%):* Soft Cloud `#F2F7FA` (`--background`) dengan gradasi sangat halus ke Mint Mist `#F0FBF6`.
  - *Permukaan Struktural (30%):* Putih Bersih `#FFFFFF` (`--surface`), garis batas halus `1px` `#DCE8F0` (`--border`), teks utama Deep Slate `#0F172A`, dan teks sekunder `#475569`.
  - *Aksen Fungsional (10%):*
    - Biru Langit (`#0284C7` dengan wash `#E0F2FE`) untuk tombol aksi utama, Tabungan, dan Transfer.
    - Hijau Mint (`#059669` dengan wash `#DCFCE7`) untuk Pemasukan dan target tercapai.
    - Merah Rose lembut (`#E11D48` dengan wash `#FFE4E6`) untuk Pengeluaran dan peringatan melewati anggaran.
    - Amber hangat (`#D97706` dengan wash `#FEF3C7`) untuk peringatan anggaran 75%–99%.
- **Tipografi & Disiplin Angka:**
  - *Display & Navigasi:* **Plus Jakarta Sans** (SemiBold/Bold) untuk judul halaman dan saldo utama agar terasa modern dan ramah.
  - *Teks Isi:* **DM Sans** (Regular/Medium) untuk keterbacaan nyaman pada catatan dan saran AI.
  - *Angka Finansial:* **JetBrains Mono** atau `tabular-nums` sejajar secara vertikal pada seluruh nominal Rupiah, tabel transaksi, dan persentase.
- **Komposisi & Responsivitas:**
  - *Desktop (1440px):* Sidebar tetap di kiri (`248px`) berisi 5 menu utama + akses Saran AI + tombol Reset Data Contoh / Keluar, header atas ringkas, dan kanvas Bento Grid 12 kolom dengan elevasi datar tunggal (tanpa kartu bersarang di dalam kartu).
  - *Mobile (375px–430px):* Bottom Navigation Bar ramah ibu jari dengan tombol **`+` (Tambah Transaksi)** menonjol di tengah, seluruh tombol minimal `44×44px`, tinggi total elemen sticky dijaga di bawah `15%` tinggi layar, dan semua kartu tersusun vertikal tanpa scroll horizontal.
- **Umpan Balik Interaktif & Gerak:** Transisi halus (`≤200ms`, hanya `transform` dan `opacity`), skeleton loader ringan saat memuat data cloud, empty state informatif dengan tombol aksi jelas ketika belum ada data, serta notifikasi toast ringkas setiap aksi berhasil/gagal.

---

## 3. Key Product Decisions & Trade-Offs

- **Proyek React + Vite Modular vs. Satu File HTML**
  - *Pendekatan Terpilih:* React + Vite + TypeScript modular dengan pustaka grafik modern (`recharts` atau `chart.js` terpasang melalui npm) dan Lucide Icons.
  - *Alasan:* Sesuai pilihan Anda untuk siap diimpor ke GitHub, di-deploy otomatis ke Vercel, dan terhubung ke database cloud dengan maintainability tinggi serta pemisahan logika UI dan server yang aman.
  - *Alternatif yang Dilewati:* Satu file HTML tunggal dengan CDN sulit dikembangkan ke backend cloud/Supabase, tidak aman menyimpan logika AI server-side, dan kurang rapi untuk proyek produksi di Vercel.
- **Koneksi Cloud PostgreSQL (Cloud SQL + Migrasi Siap Supabase)**
  - *Pendekatan Terpilih:* Menggunakan Cloud SQL PostgreSQL (melalui Drizzle ORM) untuk aplikasi aktif di AI Studio, sekaligus menyertakan berkas skema SQL siap pakai (beserta *Row Level Security* dasar) dan panduan lengkap di repositori untuk beralih ke Supabase saat Anda mengekspor ke GitHub/Vercel.
  - *Alasan:* Memberikan pengalaman penyimpanan cloud sungguhan sekarang juga tanpa perlu memblokir pratinjau aplikasi menunggu setup eksternal manual.
- **Saran Keuangan AI Berbasis Server**
  - *Pendekatan Terpilih:* Menggunakan rute backend Express khusus yang memanggil model `gemini-helium` dengan konteks ringkasan data keuangan pengguna (agregat bulanan, kategori tertinggi, sisa budget, target tabungan) dan menampilkan respons terstruktur serta sesi tanya jawab interaktif.
  - *Alasan:* Analisis menjadi benar-benar personal mengikuti perubahan transaksi nyata dan dapat berinteraksi langsung ketika pengguna bertanya cara menghemat lebih banyak.

---

## 4. Technical Architecture & Data Strategy

### Diagram Arsitektur Sistem

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    CLIENT (React + Vite + Tailwind)                     │
│  ┌─────────────┐  ┌──────────────────────────────────────────────────┐  │
│  │  Auth Gate  │  │          5 Menu Utama & Bento Dashboard          │  │
│  │ ID/Password │  │  Dashboard · Transaksi · Goals · Budget · Dompet │  │
│  │ + Google    │  │  + Panel Saran AI Interaktif & Panduan Deploy    │  │
│  └──────┬──────┘  └────────────────────────┬─────────────────────────┘  │
└─────────┼──────────────────────────────────┼────────────────────────────┘
          │ HTTPS JSON + Bearer Token        │
┌─────────▼──────────────────────────────────▼────────────────────────────┐
│                   SERVER (Express + TypeScript API)                     │
│  ┌──────────────────┐  ┌──────────────────────┐  ┌───────────────────┐  │
│  │  Auth & Session  │  │   Finance REST API   │  │   AI Coach API    │  │
│  │  scrypt + Token  │  │  Wallets · Tx · Goal │  │  @google/genai    │  │
│  │  & Firebase Auth │  │  Budgets · Bills     │  │  (gemini-helium)  │  │
│  └────────┬─────────┘  └──────────┬───────────┘  └─────────┬─────────┘  │
└───────────┼───────────────────────┼────────────────────────┼────────────┘
            │ Drizzle ORM (Param)   │                        │ HTTPS
┌───────────▼───────────────────────▼───────────┐   ┌────────▼───────────┐
│   Cloud SQL for PostgreSQL (Live in Studio)   │   │   Gemini API       │
│   + Skema SQL & RLS Siap Ekspor ke Supabase   │   │   (Server Key)     │
└───────────────────────────────────────────────┘   └────────────────────┘
```

### Model Data Utama (PostgreSQL)

- **users:** Identitas pengguna (`id`, `username`/ID login unik, `password_hash`, `display_name`, `firebase_uid` opsional, `created_at`).
- **wallets:** Daftar akun keuangan (`name`, `type`: Tunai/Bank/E-Wallet/Investasi, `balance_initial`, `is_liability`, `color_token`). Saldo aktif selalu dihitung akurat dari saldo awal + mutasi transaksi & transfer.
- **transactions:** Seluruh arus kas (`type`: income/expense/transfer, `amount`, `category`, `wallet_id`, `to_wallet_id` untuk transfer, `goal_id` opsional untuk setoran tabungan, `date`, `note`). Transfer antar-dompet otomatis dikecualikan dari laporan pemasukan & pengeluaran.
- **savings_goals:** Target tabungan (`name`, `target_amount`, `deadline`, `wallet_id`, `current_amount` dihitung dari setoran terkait).
- **budgets:** Batas anggaran bulanan per kategori (`category`, `monthly_limit`, `month_key`).
- **recurring_bills:** Daftar pengingat tagihan rutin (`name`, `amount`, `due_day`, `category`, `wallet_id`) untuk lencana peringatan 7 hari ke depan di Dashboard.

### Pemetaan Interaksi & Perubahan State

- **Login & Reset Data Contoh:** Saat pengguna masuk/daftar, server memvalidasi kredensial dan mengembalikan token sesi (disimpan aman di memori aplikasi). Saat akun baru belum memiliki dompet atau pengguna menekan **Reset Data Contoh**, server menjalankan seed atomik di dalam transaksi database untuk mengisi 4 dompet, 14 transaksi, 3 target tabungan, 5 anggaran, dan 2 pengingat tagihan.
- **Tambah / Edit / Hapus Transaksi:** Formulir memvalidasi nominal > 0, dompet asal/tujuan berbeda saat transfer, dan format tanggal. Setelah server menyimpan perubahan, client menyegarkan ringkasan saldo dompet, grafik arus kas, progres anggaran, dan rasio tabungan secara sinkron.
- **Setoran Goal (`+ Setor`):** Menambahkan catatan setoran terhubung ke target tabungan (opsional sekaligus membuat transaksi transfer ke dompet tabungan), sehingga progres bar dan kalkulator *"Rp X / bulan"* langsung diperbarui.
- **Konsultasi Saran AI:** Tombol **Analisis Kebiasaan Saya** mengirim permintaan ke backend yang merangkum angka aktual milik pengguna dari PostgreSQL lalu mengembalikan kartu saran praktis (hemat kategori boros, rekomendasi alokasi tabungan, dan peringatan tagihan) serta mendukung pertanyaan lanjutan interaktif.

### Perlindungan Keamanan Inti

- **Kunci Rahasia di Server:** Kredensial database dan kunci API Gemini hanya dibaca di server melalui variabel lingkungan (`process.env`), tidak pernah dikirim ke browser.
- **Query Terparameterisasi:** Seluruh operasi baca/tulis database dijalankan melalui Drizzle ORM untuk mencegah injeksi data.
- **Verifikasi Akses & Isolasi Akun:** Setiap rute API data keuangan dan saran AI memverifikasi identitas pengguna yang sedang masuk dan memastikan pengguna hanya dapat membaca serta mengubah datanya sendiri. Kata sandi akun ID/Password disimpan dalam bentuk hash aman (`scrypt` dengan salt acak per pengguna).

### Kesiapan Ekspor GitHub, Vercel & Supabase

Saat pembangunan selesai, proyek akan menyertakan:
- Struktur repositori standar siap `git push` ke GitHub (termasuk `.gitignore` dan `.env.example` bersih tanpa secret).
- Konfigurasi deployment **Vercel** untuk build frontend Vite dan dukungan API routes.
- Skema **SQL Migrasi Supabase** lengkap (tabel, index, dan kebijakan *Row Level Security*) agar dapat langsung ditempel ke SQL Editor Supabase.
- Panduan ringkas berbahasa Indonesia (tersedia sebagai file dokumentasi `README.md` sekaligus menu **Panduan Deploy** di dalam aplikasi) mencakup langkah impor ke GitHub, menghubungkan ke Vercel, serta menyiapkan database & variabel lingkungan Supabase.
