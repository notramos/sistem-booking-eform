# Implementation Plan: Redesign Menyeluruh Frontend AlbertusKU

Source design: `DESIGN.md`

## Overview

Redesign ini menyatukan 23 halaman frontend AlbertusKU ke dalam satu pengalaman yang konsisten untuk umat, ketua lingkungan, sekretariat, P2, pastor, dan IT admin. Fokus utama adalah kejelasan alur pengajuan, keterbacaan status, efisiensi kerja staf, responsif mobile, aksesibilitas, dan pemakaian identitas visual Paroki Santo Albertus Agung secara terkendali.

Tahap ini tidak mengubah kontrak API. Implementasi dilakukan per alur vertikal agar aplikasi tetap dapat digunakan pada setiap checkpoint.

## Audit Ringkas

### Yang sudah kuat

- Menu sudah dibatasi berdasarkan peran.
- React Query, React Hook Form, Zod, dan komponen UI dasar sudah tersedia.
- Loading, error, dan empty state sudah ada pada beberapa halaman.
- Identitas marun, emas, dan logo paroki sudah tersedia.
- Kalender mobile baru sudah memakai agenda harian dan date strip.

### Masalah utama

| Temuan | Bukti | Dampak |
|---|---|---|
| Sistem visual belum konsisten | Halaman autentikasi memakai hijau dan hex langsung, dashboard memakai marun dan token. Terdapat 57 penggunaan hex langsung. | Produk terasa seperti beberapa aplikasi yang digabung. |
| Shell belum memberi konteks halaman | Header desktop hanya menyapa pengguna; judul tetap berada di setiap halaman. | Ruang vertikal terpakai dua kali dan mobile kehilangan orientasi. |
| Halaman kompleks terlalu besar | Form booking 931 baris, detail booking 627 baris, kalender 590 baris. | Sulit dirawat dan rawan ketidakkonsistenan state. |
| Kartu dipakai terlalu merata | Pelayanan umat menampilkan banyak kartu dengan bobot sama, termasuk layanan yang belum tersedia. | Layanan aktif sulit ditemukan dan layar terasa padat. |
| Loading masih berpusat pada spinner | Daftar booking dan ruangan menampilkan area kosong besar saat loading. | Pengguna tidak mengetahui struktur yang akan muncul. |
| Responsif desktop sempit belum optimal | Pada lebar sekitar 768 px, sidebar 256 px menyisakan area konten sempit dan filter terpotong. | Tablet dan laptop kecil terasa sesak. |
| Istilah dan status tersebar | Label booking, pelayanan, persetujuan, dan admin belum memakai pola copy yang sama. | Pengguna tidak selalu tahu langkah berikutnya. |
| Navigasi belum memiliki beranda kerja | Pengguna masuk langsung ke kalender. | Tidak ada ringkasan tugas, permohonan, atau aksi prioritas sesuai peran. |

## Arah Desain

**Design read:** portal layanan paroki untuk pengguna dengan kemampuan digital yang beragam, memakai bahasa visual yang tenang, terpercaya, mudah dipindai, dan dekat dengan identitas Paroki Santo Albertus Agung.

- ENERGY 1
- RHYTHM 2
- MOTION 1
- Primary: marun paroki
- Accent: emas terbatas
- Canvas: putih hangat
- Typography direction: Atkinson Hyperlegible yang disimpan lokal setelah aset font disetujui
- Motif: garis emas pendek hanya pada area merek atau dokumen resmi

## Keputusan Arsitektur UI

| Keputusan | Alasan |
|---|---|
| Buat `PageHeader`, `FilterBar`, `StatusSummary`, dan pola responsive data view bersama | Mengurangi variasi susunan halaman tanpa memaksa semua konten menjadi kartu. |
| Pisahkan container data dari komponen presentasi | Halaman besar lebih mudah diuji dan state server tidak bercampur dengan detail layout. |
| Gunakan URL untuk filter, tab, pagination, dan tanggal penting | State dapat dibagikan, browser back bekerja, dan refresh tidak menghilangkan konteks. |
| Pertahankan route API saat ini | Redesign tidak perlu memicu migrasi backend sebelum kebutuhan baru disepakati. |
| Desktop memakai tabel saat membandingkan kolom, mobile memakai list ringkas | Tabel lebar tidak dipaksa masuk ke ponsel dan data tetap mudah dipindai. |
| Status selalu memiliki label dan langkah berikutnya | Warna saja tidak cukup dan pengguna perlu tahu tindakan setelah membaca status. |
| Skeleton mengikuti struktur akhir | Loading terasa stabil dan tidak meninggalkan ruang kosong besar. |
| Tidak memaksakan dark mode pada fase awal | Aplikasi layanan paroki bersifat content-first; light mode yang kuat lebih penting. Tema gelap baru ditambahkan bila ada kebutuhan nyata. |

## Arsitektur Informasi yang Diusulkan

### Umat dan Ketua Lingkungan

- Beranda
- Pelayanan Umat
- Peminjaman Ruangan
- Pengajuan Saya
- Ruangan
- Notifikasi
- Profil

### Sekretariat, P2, dan Pastor

- Beranda kerja
- Antrean Persetujuan
- Data Booking dan Pelayanan
- Laporan
- Menu layanan yang relevan

### IT Admin dan Administrasi

- Pengguna
- Ruangan
- Master Data
- Maintenance
- Audit Log

Navigasi tetap role-based. Label `Pengajuan Saya` menjadi payung mental untuk riwayat booking dan pelayanan, walaupun route internal dapat tetap terpisah.

## Alur Utama

### Booking Ruangan

```mermaid
flowchart TD
    A[Kalender atau katalog ruangan] --> B[Pilih tanggal dan kebutuhan]
    B --> C[Pilih rekomendasi ruangan]
    C --> D[Pilih waktu]
    D --> E[Tinjau pengajuan]
    E --> F[Ajukan]
    F --> G[Lacak status dan tindak lanjut]
```

### Pelayanan Umat

```mermaid
flowchart TD
    A[Pilih layanan aktif] --> B[Lihat syarat dan akses]
    B --> C[Isi formulir]
    C --> D[Tinjau data]
    D --> E[Ajukan]
    E --> F[Lacak status dan jadwal]
```

### Persetujuan Staf

```mermaid
flowchart TD
    A[Antrean kerja] --> B[Filter prioritas]
    B --> C[Periksa detail]
    C --> D{Keputusan}
    D -->|Setujui| E[Catat jadwal atau catatan]
    D -->|Revisi| F[Jelaskan yang harus diperbaiki]
    D -->|Tolak| G[Berikan alasan]
```

## Rancangan per Area

### 1. Shell dan Beranda

**Masalah saat ini:** sidebar gelap kuat, header tidak menampilkan konteks halaman, tablet sempit, dan tidak ada beranda role-based.

**Rancangan:**

- Sidebar desktop dapat diperkecil ke icon rail pada lebar menengah.
- Menu dikelompokkan berdasarkan pekerjaan dan menu aktif memiliki bentuk serta bobot yang jelas.
- Header menampilkan breadcrumb atau judul halaman, notifikasi, dan akun.
- Mobile memakai header ringkas dan drawer yang mengelola fokus dengan benar.
- Beranda menampilkan satu pekerjaan utama sesuai peran, pengajuan yang perlu perhatian, jadwal terdekat, dan shortcut nyata. Tidak memakai empat stat card generik.

### 2. Autentikasi

**Halaman:** login, register, lupa password, reset password.

**Rancangan:**

- Satukan marun, emas, background, logo, ukuran heading, input, dan copy.
- Login desktop memakai foto gereja yang sudah tersedia; mobile memakai identitas ringkas tanpa hero tinggi.
- Registrasi memakai langkah Nomor WhatsApp, Verifikasi, Profil, lalu Selesai dengan progress yang bermakna.
- Error summary mendapat fokus setelah submit gagal; tombol tampilkan password memiliki nama aksesibel.
- Password manager, paste, dan autocomplete tetap didukung.

### 3. Kalender dan Peminjaman

**Halaman:** kalender, booking baru, booking saya, detail booking.

**Rancangan:**

- Pertahankan date strip dan agenda harian pada mobile.
- Desktop menampilkan kalender dan agenda dengan toolbar yang lebih ringkas.
- Form booking dipecah menjadi Kebutuhan, Jadwal, Ruangan, Waktu, dan Tinjau.
- Ringkasan pengajuan tetap terlihat pada desktop dan tersedia sebagai panel ringkas pada mobile.
- Booking Saya menampilkan status, tanggal terdekat, ruangan, dan tindakan berikutnya sebelum metadata lain.
- Detail booking menempatkan status dan langkah berikutnya di atas, lalu detail, rangkaian tanggal, timeline, dan tindakan.

### 4. Pelayanan Umat

**Halaman:** katalog layanan, form layanan, detail layanan.

**Rancangan:**

- Pisahkan layanan tersedia, terbatas berdasarkan peran, dan belum tersedia.
- Layanan tersedia tampil lebih dahulu sebagai list informatif; layanan belum tersedia diringkas dalam disclosure, bukan memenuhi grid utama.
- Sebelum form, tampilkan syarat, dokumen, estimasi proses, dan siapa yang dapat mengajukan.
- Dynamic fields memakai section dan label konsisten.
- Detail layanan menampilkan status, jadwal terkonfirmasi, langkah berikutnya, dokumen, catatan, dan timeline.

### 5. Katalog Ruangan

**Halaman:** daftar ruangan dan detail ruangan.

**Rancangan:**

- Filter menempel secara kontekstual saat daftar panjang dan dapat diringkas pada mobile.
- Kartu mengutamakan nama, lokasi, kapasitas, fasilitas penting, dan ketersediaan.
- Deskripsi panjang tidak memenuhi kartu; tampilkan ringkasan dan detail pada halaman ruangan.
- Detail ruangan memakai galeri dengan ukuran media tetap, fakta utama, fasilitas, jadwal, dan CTA `Booking Ruangan Ini`.

### 6. Notifikasi dan Profil

**Rancangan:**

- Notifikasi dikelompokkan Hari Ini, Minggu Ini, dan Sebelumnya.
- Item menjelaskan apa yang berubah serta tujuan ketika dibuka.
- Pengaturan push dipisahkan dari daftar notifikasi.
- Profil dibagi menjadi Identitas, Keanggotaan, Kontak, dan Keamanan.
- Perubahan password mempunyai validasi, indikator persyaratan, dan konfirmasi sukses yang jelas.

### 7. Persetujuan dan Data Operasional

**Halaman:** persetujuan, data booking, data pelayanan, detail pengajuan.

**Rancangan:**

- Persetujuan menjadi work queue, bukan tab berisi tabel umum.
- Filter utama: jenis, status, rentang tanggal, dan item yang membutuhkan tindakan pengguna.
- Baris menampilkan pemohon, kebutuhan, jadwal, usia antrean, dan tindakan utama.
- Detail keputusan memakai panel aksi yang tetap terlihat pada desktop, tetapi tidak menutupi konten pada mobile.
- Penolakan dan permintaan revisi selalu meminta alasan yang spesifik.

### 8. Administrasi

**Halaman:** pengguna, ruangan, master data, maintenance, audit log, laporan.

**Rancangan:**

- Terapkan urutan judul, aksi, filter, hasil, paginasi.
- Form create dan edit memakai dialog untuk entitas sederhana, halaman atau sheet untuk form panjang.
- Audit Log mengutamakan aktor, aksi, objek, waktu, dan perubahan penting.
- Maintenance mengutamakan benturan jadwal dan dampak pada booking.
- Laporan hanya memakai chart yang menjawab pertanyaan operasional; setiap chart memiliki tabel atau ringkasan tekstual yang setara.

## Component Contract

Komponen bersama yang perlu dibangun bertahap:

- `PageHeader`: judul, deskripsi, breadcrumb, aksi utama.
- `ResponsiveToolbar`: filter utama, filter tambahan, reset, jumlah hasil.
- `StatusBadge` dan `StatusSummary`: label status, deskripsi, langkah berikutnya.
- `DataState`: skeleton, empty, error, permission.
- `ResponsiveDataView`: tabel desktop dan list mobile dengan sumber data sama.
- `FormSection`: heading, deskripsi, fields, error anchor.
- `ReviewSummary`: ringkasan sebelum submit.
- `StickyActionBar`: aksi utama mobile dengan safe spacing.
- `ConfirmActionDialog`: keputusan berisiko dengan alasan bila diperlukan.

## Strategi Implementasi

### Phase 1: Foundation

- Token visual, typography, state, motion, dan content width.
- Shell desktop, tablet, mobile, serta page header.
- Komponen status, toolbar, dan data state.

### Phase 2: Auth and User Entry

- Login, register, forgot password, reset password.
- Beranda role-based memakai data yang sudah tersedia.

### Phase 3: Booking Journey

- Kalender final, booking wizard, booking list, booking detail.
- Katalog dan detail ruangan.

### Phase 4: Congregation Services

- Katalog layanan, form dinamis, detail dan tracking.

### Phase 5: Staff Workflow

- Antrean persetujuan, data booking dan pelayanan, keputusan detail.

### Phase 6: Administration and Reports

- Users, rooms, master data, maintenance, audit, reports.

### Phase 7: Quality Gate

- Responsif, keyboard, screen reader, contrast, reduced motion, console, loading, error, empty, permission, build, dan alur per peran.

## Verification Strategy

### Automated

- `npm run lint` untuk file yang disentuh dan full lint setelah masalah existing dipisahkan.
- `npx tsc --noEmit` pada setiap checkpoint.
- `npm run build` setelah font tidak lagi memerlukan fetch eksternal.

### Browser

- Viewport: 320, 375, 768, 1024, 1440 px.
- Role matrix: umat, ketua lingkungan, sekretariat, P2 atau pastor, IT admin.
- State matrix: loading, data, empty, filtered empty, error, permission denied, success.
- Keyboard: Tab, Shift+Tab, Enter, Space, Escape, arrow keys pada kalender dan tab.
- Alur: login, booking, pelayanan, tracking, approval, admin CRUD, report export.

## Risks and Mitigations

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Redesign sekaligus menghasilkan perubahan terlalu besar | Regression dan review sulit | Kirim per alur vertikal dan checkpoint. |
| API tidak menyediakan ringkasan beranda | Beranda lambat atau banyak request | Gunakan query existing dahulu; catat endpoint agregasi sebagai kebutuhan terpisah bila terbukti perlu. |
| Status booking dan pelayanan berbeda | Komponen status menjadi terlalu umum | Pakai contract visual bersama, tetapi mapping domain tetap terpisah. |
| Tabel admin terlalu lebar | Overflow dan aksi sulit dijangkau | Prioritaskan kolom berdasarkan keputusan, lalu gunakan list mobile. |
| Font eksternal menggagalkan build | Deployment tidak stabil | Self-host setelah aset disetujui atau pertahankan fallback sistem. |
| Perubahan shell memengaruhi seluruh route | Dampak tinggi | Implementasikan lebih awal dan verifikasi semua role sebelum fitur lain. |
| Backend lokal tidak selalu tersedia | Verifikasi visual terhambat | Siapkan state component yang dapat diuji tanpa data palsu dan jalankan alur penuh ketika API aktif. |

## Definition of Done

- Semua halaman mengikuti `DESIGN.md` atau memiliki override yang terdokumentasi.
- Setiap layar memiliki satu focal point dan satu aksi utama yang jelas.
- Tidak ada kontrol mati, horizontal overflow, atau konten tertutup sticky UI.
- Loading, empty, error, permission, dan success state relevan tersedia.
- Semua tindakan dapat dilakukan dengan keyboard dan fokus terlihat.
- Teks dan komponen memenuhi kontras WCAG AA.
- Tidak ada statistik, aktivitas, atau konten realistis yang dibuat-buat.
- Lint, typecheck, dan build berhasil atau blocker existing dicatat secara eksplisit.
- Alur utama diperiksa pada seluruh role dan breakpoint yang ditentukan.

## Approval Gate

Implementasi tidak dimulai sebelum arah desain, arsitektur informasi, dan urutan fase di atas disetujui. Setelah disetujui, mulai dari Foundation dan Shell karena seluruh halaman bergantung padanya.
