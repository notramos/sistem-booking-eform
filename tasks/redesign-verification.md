# Verifikasi Implementasi Redesign AlbertusKU

Tanggal: 24 November 2026

## Sudah diterapkan

- Sistem token visual maroon, gold, warm neutral, serta warna status semantik.
- Shell responsif dengan navigasi berbasis role, drawer mobile, skip link, dan konteks halaman.
- Beranda baru berbasis role dengan data pengajuan nyata dan antrean staf.
- Layout autentikasi bersama untuk login, lupa password, reset password, dan registrasi tiga tahap.
- Kalender mobile berupa week strip, agenda harian, dan month sheet; desktop mempertahankan kalender padat.
- Header dan hierarki konten konsisten pada katalog, form, operasional, dan halaman administrasi.
- Katalog pelayanan memisahkan layanan tersedia dari layanan terbatas atau belum tersedia.
- State loading utama memakai skeleton, dengan empty dan error state yang menjelaskan tindakan berikutnya.
- Input dan select memiliki target sentuh, hubungan label, error, focus ring, serta atribut aksesibilitas yang konsisten.

## Hasil pemeriksaan

- `npx tsc --noEmit`: lulus.
- Focused ESLint untuk seluruh file redesign: lulus tanpa error.
- `npx eslint src`: tidak ada error; tersisa warning lama pada React Hook Form, `img` detail ruangan, dan import tidak terpakai di dialog lama.
- `next build`: kompilasi dan pemeriksaan TypeScript lulus. Tahap prerender berhenti karena Windows menolak pembuatan folder segmen route di `.next` (`EPERM`), termasuk setelah `.next` dibuat ulang.
- `git diff --check`: lulus; hanya ada peringatan normalisasi LF/CRLF dari Git Windows.

## Pemeriksaan manual yang masih diperlukan

- Click-through role umat, sekretariat, P2 atau pastor, dan IT admin dengan backend aktif.
- Breakpoint 320, 375, 768, 1024, dan 1440 px pada browser.
- Alur lengkap booking reguler, booking rutin, revisi, approval, serta pelayanan umat.
- Perbaikan environment Windows untuk memastikan tahap static generation build selesai.
