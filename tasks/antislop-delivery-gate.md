# Antislop Delivery Gate: Rencana Redesign Frontend AlbertusKU

Scope gate ini adalah `DESIGN.md`, `tasks/plan.md`, dan `tasks/todo.md`. Tahap ini menghasilkan arah desain dan rencana, bukan implementasi UI baru.

## Block 1: Hard Gate

- R-02 PASS: dokumen tidak memakai em dash.
- R-03 PASS: rencana menetapkan verifikasi 320 sampai 1440 px dan melarang horizontal overflow; belum ada UI baru yang dikirim pada tahap ini.
- R-17 PASS: tidak ada statistik produk, pengguna, atau performa yang dibuat-buat; angka audit berasal dari pemeriksaan source lokal.
- R-18 PASS: tidak ada testimonial.
- R-23 PASS: tidak ada logo, foto, ilustrasi, atau font baru yang dibuat; penambahan aset font secara eksplisit menunggu persetujuan.
- R-24 PASS: navigasi yang diusulkan dipetakan ke pekerjaan dan route existing; route beranda baru dicatat sebagai implementasi nyata, bukan tautan kosong.
- R-25 PASS: WCAG AA, contrast text 4.5:1, dan contrast non-text 3:1 menjadi acceptance criteria.
- R-26 PASS: setiap kontrol yang direncanakan memiliki perilaku, tujuan, atau tidak boleh dikirim.
- R-27 PASS: loading, empty, filtered empty, error, permission, dan success state wajib pada seluruh data surface.
- R-28 PASS: tidak ada FAQ.
- R-32 PASS: keyboard, focus visible, focus trap, Escape, arrow keys, dan focus return masuk ke verification matrix.
- R-33 PASS: rencana melarang source patching eksternal; dokumen dibuat langsung sebagai source markdown.
- R-34 PASS: dark mode tidak dipaksakan dan tidak ada theme toggle setengah jadi yang dikirim.
- R-35 PASS: existing UI dilihat pada browser lokal; click-through penuh diwajibkan pada Task 18 sebelum implementasi dianggap selesai.
- R-36 PASS: tidak ada klaim keamanan, compliance, atau performa yang tidak terukur.
- R-37 PASS: Design Read serta ENERGY 1 / RHYTHM 2 / MOTION 1 ditetapkan sebelum rancangan.
- R-38 PASS: rencana melarang data, feed, metrik, atau konten realistis palsu.
- R-39 PASS: target sentuh, native controls, labels, states, keyboard, reduced motion, landmarks, dan focus visibility menjadi contract desain.
- R-40 PASS: media sizing dan measurement masuk quality gate; tahap ini tidak menambahkan media atau klaim performa.

## Block 2: Purpose Gate

- R-01 PASS: marun menandai aksi utama dan emas hanya menjadi aksen identitas atau konteks penting; gradient dan glow tidak menjadi default.
- R-04 PASS: Lucide dipertahankan untuk menghindari dependency baru; ikon harus relevan, aksesibel, dan bukan dekorasi generik.
- R-06 PASS: Atkinson Hyperlegible diusulkan untuk keterbacaan lintas usia; implementasi menunggu persetujuan aset dan self-hosting.
- R-07 PASS: tidak ada grid, dot pattern, atau blueprint background.
- R-08 PASS: tidak ada panah dekoratif sebagai default CTA.
- R-09 PASS: badge hanya untuk status, peran, jumlah, atau akses nyata.
- R-10 PASS: glassmorphism tidak dipakai sebagai bahasa visual.
- R-12 PASS: shadow hanya untuk dialog, menu, dan sheet yang benar-benar elevated.
- R-13 PASS: glow tidak dipakai.
- R-14 PASS: hierarchy mengikuti keputusan pengguna; halaman layanan, antrean, dan daftar tidak dipaksa menjadi card grid seragam.
- R-19 PASS: MOTION 1 membatasi gerak pada feedback, panel, langkah, dan perubahan status.
- R-22 PASS: tidak ada ilustrasi generik; foto existing hanya dipertahankan jika relevan dan sudah tersedia.

## Block 3: Liveliness

- PASS: dials dinyatakan sebagai ENERGY 1 / RHYTHM 2 / MOTION 1.
- PASS: struktur kalender, form, detail, queue, dan laporan berbeda sesuai pekerjaan sehingga RHYTHM 2 nyata.
- PASS: setiap layar diwajibkan memiliki satu focal point dan satu aksi utama.
- PASS: whitespace dipakai untuk memisahkan konteks, keputusan, detail, dan tindakan.
- PASS: marun menjadi primary dan emas menjadi satu deliberate accent yang terbatas.
- PASS: motif garis emas pendek hanya muncul pada area merek atau dokumen resmi.
- PASS: Design Read dicatat di `DESIGN.md` sebelum task breakdown.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: keputusan warna, typography, layout, spacing, card, icon, motion, dan theme memiliki alasan tertulis.
- C-2 PASS: plan dan definition of done melarang kontrol mati.
- C-3 PASS: seluruh area berasal dari pekerjaan nyata seperti booking, pelayanan, approval, CRUD, audit, dan laporan.
- C-4 PASS: task matrix mencakup state, role, breakpoint, keyboard, permission, dan reduced motion.
- C-5 PASS: tidak ada testimonial, metrik, aktivitas, atau claim palsu.
- R-05 PASS: rancangan tidak memakai hero marketing, bento, stat card row, atau template dashboard generik.
- R-11 PASS: radius berbeda berdasarkan hierarchy dan tidak semua elemen menjadi pill.
- R-15 PASS: CTA memakai tindakan spesifik seperti Ajukan Booking, Setujui Permohonan, dan Simpan Perubahan.
- R-16 PASS: tidak ada buzzword pemasaran.
- R-20 PASS: identitas berasal dari fungsi pelayanan paroki, marun, emas, logo existing, dan motif yang dibatasi.
- R-21 PASS: light mode dipilih karena produk content-first; dark mode tidak dipaksakan atau dijanjikan tanpa kebutuhan.
- R-29 PASS: palette dibatasi pada marun, netral, emas, dan semantic colors yang hanya membawa status.
- R-30 PASS: referensi dipakai sebagai evidence; rancangan tidak menyalin Linear, Vercel, Notion, atau produk lain.
- R-31 PASS: semua keputusan utama memiliki alasan satu baris di `DESIGN.md` atau `tasks/plan.md`.

## Result

PASS: rancangan siap direview pemilik produk. Implementasi masih menunggu approval gate pada `tasks/plan.md`.
