# Arah Desain AlbertusKU

## Product Read

AlbertusKU adalah portal operasional Paroki Santo Albertus Agung untuk umat, ketua lingkungan, sekretariat, P2, pastor, dan IT admin. Produk ini membantu pengguna menemukan layanan, mengajukan peminjaman atau pelayanan, memantau status, menyelesaikan persetujuan, dan mengelola data paroki.

**Design read:** portal layanan paroki untuk pengguna dengan tingkat kemampuan digital yang beragam, memakai bahasa visual yang tenang, terpercaya, mudah dipindai, dan dekat dengan identitas Paroki Santo Albertus Agung.

**Dials:** ENERGY 1 / RHYTHM 2 / MOTION 1.

- ENERGY 1: antarmuka tidak mencari perhatian; tugas dan status menjadi fokus.
- RHYTHM 2: struktur halaman konsisten, tetapi kalender, formulir, detail, dan tabel memakai komposisi sesuai pekerjaan masing-masing.
- MOTION 1: gerakan hanya untuk umpan balik, transisi panel, perubahan langkah, dan perubahan status.

## Tujuan Pengalaman

1. Pengguna selalu tahu tindakan utama pada layar saat ini.
2. Status permohonan menjelaskan posisi proses dan langkah berikutnya.
3. Formulir panjang dapat diselesaikan tanpa kehilangan konteks.
4. Staf dapat memproses antrean kerja dengan cepat tanpa membaca kartu dekoratif.
5. Semua alur tetap dapat digunakan pada ponsel kecil, keyboard, dan pembaca layar.

## Identitas Visual

### Warna

| Peran | Arah | Alasan |
|---|---|---|
| Primary | Marun paroki | Menghubungkan aplikasi dengan identitas resmi dan menandai aksi utama. |
| Accent | Emas hangat | Dipakai terbatas untuk penanda penting, hari raya, atau detail identitas. Bukan warna tombol utama. |
| Canvas | Putih hangat | Mengurangi kesan dashboard korporat dan menjaga keterbacaan konten panjang. |
| Ink | Arang netral | Lebih nyaman daripada hitam murni untuk teks antarmuka. |
| Semantic | Hijau, amber, merah, biru | Hanya untuk status nyata dan selalu disertai label atau ikon. |

Palet aktif dibatasi pada marun, netral, dan emas. Warna status tidak dihitung sebagai dekorasi dan hanya muncul ketika membawa makna.

### Tipografi

- Arah yang disarankan: Atkinson Hyperlegible untuk judul dan isi karena tetap jelas bagi pengguna lintas usia dan pada ukuran kecil.
- Font harus disimpan lokal agar build tidak bergantung pada unduhan Google Fonts.
- Jika aset font belum disetujui, gunakan fallback sistem yang stabil dan jangan mengubah font produksi.
- Ukuran isi minimum 16 px untuk formulir dan konten utama; teks 12 sampai 14 px hanya untuk metadata sekunder.

### Bentuk dan Elevasi

- Radius kecil untuk input dan tombol, radius sedang untuk card, radius besar hanya untuk dialog atau sheet utama.
- Konten utama memakai border dan perbedaan permukaan, bukan bayangan besar.
- Bayangan hanya menandai elemen yang benar-benar berada di atas halaman seperti menu, dialog, dan sheet.
- Badge hanya untuk status, peran, jumlah, atau batas akses yang nyata.

### Ikon

- Pertahankan Lucide yang sudah dipakai agar tidak menambah dependency.
- Gunakan ikon hanya jika membantu pemindaian atau memperjelas kontrol.
- Ikon dekoratif disembunyikan dari accessibility tree.
- Tombol ikon selalu memiliki nama aksesibel dan target sentuh minimal 44 x 44 px.

## Motif Identitas

Motif AlbertusKU adalah garis emas pendek sebagai penanda konteks sakral atau institusional, bukan garis dekoratif pada setiap kartu. Motif hanya boleh muncul pada area merek, halaman autentikasi, atau judul dokumen resmi. Area kerja aplikasi tetap bersih dan berfokus pada data.

## Arsitektur Informasi

### Umat dan Ketua Lingkungan

1. Beranda
2. Pelayanan Umat
3. Peminjaman Ruangan
4. Pengajuan Saya
5. Ruangan
6. Notifikasi
7. Profil

`Pengajuan Saya` menjadi konsep navigasi yang menyatukan pemahaman pengguna terhadap booking dan pelayanan. Implementasi dapat tetap memakai rute yang ada, tetapi label dan hubungan antarhalaman harus terasa sebagai satu area pelacakan.

### Sekretariat dan Pengambil Keputusan

1. Antrean Persetujuan
2. Data Booking dan Pelayanan
3. Laporan
4. Seluruh menu umat yang relevan

### Administrasi

1. Pengguna
2. Ruangan
3. Master Data
4. Maintenance
5. Audit Log

## Pola Shell

### Desktop

- Sidebar dikelompokkan berdasarkan pekerjaan, bukan daftar datar.
- Header menampilkan konteks halaman, notifikasi, dan menu akun.
- Lebar konten memakai container maksimal agar formulir dan paragraf tidak terlalu lebar.
- Menu aktif dibedakan dengan bentuk, bobot, dan warna agar tidak bergantung pada warna saja.

### Mobile

- Header ringkas berisi menu, judul halaman, notifikasi, dan akun.
- Navigasi utama memakai maksimal empat tujuan prioritas dan satu menu Lainnya, atau drawer jika evaluasi jumlah menu per peran lebih cocok.
- Aksi utama dapat menempel di bawah layar jika konteksnya tunggal, misalnya Ajukan Booking.
- Konten diberi ruang bawah agar tidak tertutup aksi sticky.

## Pola Halaman

### Daftar dan Antrean

Urutan: judul dan deskripsi singkat, aksi utama, filter, hasil, paginasi. Desktop memakai tabel bila perbandingan kolom penting. Mobile memakai baris atau kartu ringkas yang mengutamakan status, waktu, dan tindakan.

### Formulir

- Pecah hanya pada batas mental yang nyata: kebutuhan, jadwal, pilihan, dan tinjau.
- Label selalu terlihat; placeholder tidak menggantikan label.
- Kesalahan muncul dekat field dan ringkasan kesalahan mendapat fokus setelah submit gagal.
- Desktop menampilkan ringkasan pengajuan di sisi kanan jika membantu verifikasi.
- Mobile memakai footer aksi yang tidak menutupi field atau keyboard.

### Detail

Urutan: identitas permohonan, status dan langkah berikutnya, informasi utama, timeline, dokumen atau catatan, tindakan. Aksi berisiko dipisahkan secara visual dan meminta konfirmasi.

### Kalender

- Mobile memakai date strip mingguan dan agenda harian.
- Desktop memakai kalender bulan dan agenda.
- Warna tidak memikul terlalu banyak makna; jumlah agenda dan status ditulis sebagai teks.

### Laporan

- Setiap visualisasi harus menjawab pertanyaan operasional yang tertulis pada judul.
- Jangan menampilkan chart hanya untuk mengisi ruang.
- Sediakan tabel atau ringkasan tekstual ketika lebih mudah dibaca.

## Bahasa dan Status

- Gunakan Bahasa Indonesia secara konsisten.
- CTA menyebut tindakan spesifik seperti `Ajukan Booking`, `Setujui Permohonan`, atau `Simpan Perubahan`.
- Hindari istilah generik seperti `Submit`, `Action`, `Data`, atau `Lanjutkan` tanpa konteks.
- Setiap status memiliki: label, warna semantik, deskripsi singkat, dan langkah berikutnya.

## State Wajib

Setiap permukaan data harus mendukung:

1. Loading dengan skeleton yang menyerupai struktur akhir.
2. Empty state yang menjelaskan penyebab dan tindakan berikutnya.
3. Error state yang menjelaskan bagian yang gagal dan menyediakan retry.
4. Permission state yang menjelaskan alasan akses dibatasi.
5. Success state yang memberi nomor referensi atau tautan pelacakan bila tersedia.

## Aksesibilitas dan Responsif

- Target WCAG 2.1 AA.
- Kontras teks normal minimal 4.5:1 dan komponen non-teks minimal 3:1.
- Semua fungsi tersedia dengan Tab, Shift+Tab, Enter, Space, Escape, dan tombol arah bila pola membutuhkannya.
- Fokus selalu terlihat dan tidak tertutup header atau footer sticky.
- Uji pada 320, 375, 768, 1024, dan 1440 px.
- Dukung `prefers-reduced-motion`.
- Jangan memakai warna sebagai satu-satunya penanda status.

## Batasan Desain

- Tidak memakai hero marketing, testimoni, statistik palsu, atau kartu dashboard generik.
- Tidak memakai gradient ungu, glow, glassmorphism menyeluruh, atau bento grid sebagai identitas.
- Tidak membuat setiap bagian menjadi card.
- Tidak menambahkan aset logo, foto, ilustrasi, atau font tanpa persetujuan eksplisit.
- Tidak mengubah kontrak API hanya untuk memenuhi tampilan sebelum kebutuhan backend disepakati.
