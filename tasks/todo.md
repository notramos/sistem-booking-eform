# Checklist Implementasi Redesign Frontend AlbertusKU

Referensi wajib: `DESIGN.md` dan `tasks/plan.md`.

Kalender mobile yang sudah dibuat menjadi baseline. Ekstraksi desktop, konsolidasi token, dan verifikasi browser tetap masuk ke task redesign berikut.

## Phase 1: Foundation

## Task 1: Konsolidasi token visual dan typography

**Description:** Satukan warna, spacing, radius, elevation, typography, focus ring, dan motion ke token semantik yang dipakai seluruh aplikasi.

**Acceptance criteria:**
- [ ] Halaman produksi tidak lagi memerlukan warna hex untuk elemen UI umum.
- [ ] Token memiliki alasan dan mapping light mode yang memenuhi kontras.
- [ ] Font tidak memerlukan fetch jaringan saat build.

**Verification:**
- [ ] Periksa contrast primary, muted, status, border, dan focus.
- [ ] Jalankan `npx tsc --noEmit` dan `npm run build`.

**Dependencies:** None.

**Files likely touched:**
- `src/app/globals.css`
- `src/app/layout.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/badge.tsx`

**Estimated scope:** Medium.

## Task 2: Redesign shell dan navigasi role-based

**Description:** Bangun shell desktop, tablet, dan mobile yang memberi konteks halaman serta mempertahankan pembatasan menu berdasarkan peran.

**Acceptance criteria:**
- [ ] Sidebar memiliki grouping, marker aktif, collapse tablet, dan drawer mobile.
- [ ] Header menampilkan konteks halaman, notifikasi, dan akun tanpa duplikasi judul.
- [ ] Drawer mengelola Escape, focus trap, dan pengembalian fokus.

**Verification:**
- [ ] Uji role umat, sekretariat, dan IT admin.
- [ ] Uji pada 375, 768, 1024, dan 1440 px.
- [ ] Uji keyboard dari menu trigger sampai navigasi.

**Dependencies:** Task 1.

**Files likely touched:**
- `src/components/layout/AppShell.tsx`
- `src/components/layout/Header.tsx`
- `src/components/layout/Sidebar.tsx`
- `src/app/(dashboard)/layout.tsx`
- `src/components/layout/PageHeader.tsx`

**Estimated scope:** Medium.

## Task 3: Bangun pola status, toolbar, dan data state bersama

**Description:** Buat komponen bersama untuk status, filter, loading, empty, error, dan permission state tanpa memaksa semua konten menjadi card.

**Acceptance criteria:**
- [ ] Status memiliki label, deskripsi, dan langkah berikutnya.
- [ ] Filter dapat dipakai pada desktop dan mobile tanpa overflow.
- [ ] Loading, empty, error, dan permission state menjelaskan konteks serta tindakan.

**Verification:**
- [ ] Render seluruh variant di halaman pengembangan atau route pemakai pertama.
- [ ] Uji contrast, accessible name, dan keyboard.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Task 1.

**Files likely touched:**
- `src/components/ui/status-summary.tsx`
- `src/components/ui/responsive-toolbar.tsx`
- `src/components/ui/data-state.tsx`
- `src/lib/status.ts`

**Estimated scope:** Medium.

## Checkpoint: Foundation

- [ ] Shell bekerja untuk seluruh role.
- [ ] Tidak ada overflow pada breakpoint utama.
- [ ] Token dan pola komponen disetujui sebelum migrasi halaman.
- [ ] Typecheck dan build berhasil.

## Phase 2: Auth and Entry

## Task 4: Satukan login, lupa password, dan reset password

**Description:** Terapkan satu layout autentikasi, copy, input, feedback, dan identitas visual pada tiga alur masuk akun.

**Acceptance criteria:**
- [ ] Ketiga halaman memakai struktur dan token yang sama.
- [ ] Error summary dan error field memiliki hubungan aksesibel.
- [ ] Password manager, paste, autocomplete, loading, dan success state bekerja.

**Verification:**
- [ ] Uji validasi kosong, credential salah, link invalid, dan sukses.
- [ ] Uji 320 px serta keyboard-only.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 1 and 3.

**Files likely touched:**
- `src/app/login/page.tsx`
- `src/app/forgot-password/page.tsx`
- `src/app/reset-password/page.tsx`
- `src/components/auth/AuthLayout.tsx`

**Estimated scope:** Medium.

## Task 5: Redesign registrasi bertahap

**Description:** Rapikan alur Nomor WhatsApp, Verifikasi, Profil, dan Selesai menjadi progress yang jelas dan tahan terhadap error.

**Acceptance criteria:**
- [ ] Setiap langkah menjelaskan tujuan, data, dan aksi utama.
- [ ] Kembali ke langkah sebelumnya tidak menghapus data yang valid.
- [ ] OTP, error, loading, resend, dan success state dapat dipahami.

**Verification:**
- [ ] Uji alur valid, OTP salah, resend, dan validation error.
- [ ] Uji 320, 375, dan 768 px.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 1 and 3.

**Files likely touched:**
- `src/app/register/page.tsx`
- `src/components/auth/RegisterProgress.tsx`
- `src/components/auth/AuthLayout.tsx`
- `src/hooks/useRegister.ts`

**Estimated scope:** Medium.

## Task 6: Tambahkan beranda role-based

**Description:** Beri pengguna landing setelah login yang mengutamakan pekerjaan nyata sesuai peran tanpa stat card atau aktivitas palsu.

**Acceptance criteria:**
- [ ] Umat melihat aksi layanan, pengajuan yang perlu perhatian, dan jadwal terdekat.
- [ ] Staf melihat antrean yang perlu tindakan dan shortcut operasional.
- [ ] Semua data berasal dari query existing atau dilabeli unavailable, bukan dibuat-buat.

**Verification:**
- [ ] Uji content per role dan state kosong.
- [ ] Pastikan tidak ada request duplikat yang tidak perlu.
- [ ] Jalankan focused lint, typecheck, dan browser check.

**Dependencies:** Tasks 2 and 3.

**Files likely touched:**
- `src/app/(dashboard)/dashboard/page.tsx`
- `src/components/dashboard/UserHome.tsx`
- `src/components/dashboard/StaffHome.tsx`
- `src/components/layout/Sidebar.tsx`

**Estimated scope:** Medium.

## Checkpoint: Entry Experience

- [ ] Login sampai landing sesuai role berjalan.
- [ ] Auth pages konsisten pada mobile dan desktop.
- [ ] Tidak ada konten palsu atau kontrol mati.

## Phase 3: Booking and Rooms

## Task 7: Selesaikan arsitektur kalender mobile dan desktop

**Description:** Pertahankan kalender mobile yang sudah dibuat, ekstrak desktop, sinkronkan URL tanggal dan view, serta rapikan state loading dan error.

**Acceptance criteria:**
- [ ] Mobile dan desktop memakai satu sumber state tanggal.
- [ ] Desktop calendar keluar dari page container besar tanpa perubahan perilaku.
- [ ] Tanggal dan mode view dapat dipertahankan saat refresh atau browser back.

**Verification:**
- [ ] Uji pindah minggu, bulan, pilih tanggal, agenda, dan booking CTA.
- [ ] Uji loading, error, kosong, holiday, dan booking limit.
- [ ] Jalankan focused lint, typecheck, dan build.

**Dependencies:** Tasks 1 to 3.

**Files likely touched:**
- `src/app/(dashboard)/booking/calendar/page.tsx`
- `src/components/booking/DesktopCalendarView.tsx`
- `src/components/booking/MobileCalendarView.tsx`
- `src/lib/calendar.ts`

**Estimated scope:** Medium.

## Task 8: Pecah form booking menjadi wizard berbasis kebutuhan

**Description:** Ubah halaman booking besar menjadi langkah Kebutuhan, Jadwal, Ruangan, Waktu, dan Tinjau dengan ringkasan yang tetap terlihat.

**Acceptance criteria:**
- [ ] Pengguna selalu tahu langkah, data yang belum lengkap, dan booking yang akan diajukan.
- [ ] Rekomendasi ruangan dan konflik jadwal tampil dekat keputusan terkait.
- [ ] Submit hanya tersedia dari tahap tinjau dengan payload lama yang tetap kompatibel.

**Verification:**
- [ ] Uji booking sekali, rutin, edit, conflict, dan validation error.
- [ ] Uji keyboard, mobile sticky action, serta browser back internal.
- [ ] Jalankan focused lint, typecheck, dan API contract check.

**Dependencies:** Tasks 1 to 3 and 7.

**Files likely touched:**
- `src/app/(dashboard)/booking/new/page.tsx`
- `src/components/booking/BookingWizard.tsx`
- `src/components/booking/BookingReview.tsx`
- `src/components/booking/RoomRecommendationList.tsx`
- `src/components/booking/TimeSlotPicker.tsx`

**Estimated scope:** Medium.

## Task 9: Redesign daftar dan detail booking

**Description:** Prioritaskan status, jadwal, ruang, dan langkah berikutnya pada daftar serta detail booking.

**Acceptance criteria:**
- [ ] Desktop list dan mobile list memakai hierarchy data yang sesuai layar.
- [ ] Detail menampilkan status dan langkah berikutnya sebelum metadata.
- [ ] Tindakan approve, revise, reject, edit, dan cancel dipisahkan sesuai risiko.

**Verification:**
- [ ] Uji seluruh status dan permission pemilik versus staf.
- [ ] Uji rangkaian booking rutin serta timeline.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 1 to 3.

**Files likely touched:**
- `src/app/(dashboard)/my-bookings/page.tsx`
- `src/app/(dashboard)/booking/[id]/page.tsx`
- `src/components/detail/StatusStepper.tsx`
- `src/components/detail/ActivityTimeline.tsx`
- `src/components/detail/BookingActionPanel.tsx`

**Estimated scope:** Medium.

## Task 10: Redesign katalog dan detail ruangan

**Description:** Fokuskan kartu dan detail ruangan pada kapasitas, lokasi, fasilitas penting, ketersediaan, dan aksi booking.

**Acceptance criteria:**
- [ ] Deskripsi panjang tidak memadati kartu daftar.
- [ ] Filter dapat dipakai pada mobile tanpa kehilangan jumlah hasil.
- [ ] Detail ruangan menyediakan CTA booking yang membawa room dan konteks tanggal.

**Verification:**
- [ ] Uji data lengkap, tanpa foto, tanpa fasilitas, dan hasil filter kosong.
- [ ] Uji 320 sampai 1440 px.
- [ ] Jalankan focused lint, typecheck, dan media layout check.

**Dependencies:** Tasks 1 to 3 and 8.

**Files likely touched:**
- `src/app/(dashboard)/rooms/page.tsx`
- `src/app/(dashboard)/rooms/[id]/page.tsx`
- `src/components/rooms/RoomListItem.tsx`
- `src/components/rooms/RoomFacts.tsx`
- `src/components/rooms/RoomGallery.tsx`

**Estimated scope:** Medium.

## Checkpoint: Booking Journey

- [ ] Calendar to booking to tracking works end-to-end.
- [ ] Mobile has no overflow or hidden sticky content.
- [ ] All date, room, time, recurring, and permission states verified.

## Phase 4: Congregation Services

## Task 11: Redesign katalog pelayanan umat

**Description:** Pisahkan layanan aktif, layanan terbatas, dan layanan belum tersedia agar pilihan utama mudah ditemukan.

**Acceptance criteria:**
- [ ] Layanan aktif tampil lebih dahulu dengan syarat singkat dan CTA nyata.
- [ ] Layanan terbatas menjelaskan role yang dibutuhkan.
- [ ] Layanan belum tersedia tidak memenuhi area utama.

**Verification:**
- [ ] Uji umat, ketua lingkungan, dan admin.
- [ ] Uji tab Pilih Layanan dan Permohonan Saya.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 1 to 3.

**Files likely touched:**
- `src/app/(dashboard)/layanan-umat/page.tsx`
- `src/components/services/ServiceCatalog.tsx`
- `src/components/services/ServiceListItem.tsx`
- `src/lib/service-access.ts`

**Estimated scope:** Medium.

## Task 12: Redesign form dan detail pelayanan

**Description:** Tampilkan syarat sebelum form, kelompokkan dynamic fields, tambahkan review, dan prioritaskan status pada detail.

**Acceptance criteria:**
- [ ] Form menjelaskan syarat, dokumen, akses, dan jadwal sebelum submit.
- [ ] Dynamic fields memiliki label, error, dan section yang konsisten.
- [ ] Detail menampilkan status, jadwal, langkah berikutnya, dan timeline.

**Verification:**
- [ ] Uji Intensi Misa, Konsultasi Romo, layanan role-restricted, dan dynamic fields.
- [ ] Uji approve, revise, reject, dan scheduled state.
- [ ] Jalankan focused lint, typecheck, dan payload check.

**Dependencies:** Tasks 3 and 11.

**Files likely touched:**
- `src/app/(dashboard)/layanan-umat/new/page.tsx`
- `src/app/(dashboard)/layanan-umat/[id]/page.tsx`
- `src/components/ui/dynamic-form-fields.tsx`
- `src/components/services/ServiceReview.tsx`
- `src/components/detail/ServiceActionPanel.tsx`

**Estimated scope:** Medium.

## Phase 5: Staff Workflow

## Task 13: Ubah persetujuan menjadi work queue

**Description:** Susun antrean booking dan pelayanan berdasarkan kebutuhan tindakan, usia antrean, jadwal, dan risiko benturan.

**Acceptance criteria:**
- [ ] Filter dan count menggambarkan item yang benar-benar membutuhkan tindakan.
- [ ] Baris mengutamakan pemohon, kebutuhan, jadwal, usia, dan aksi.
- [ ] Keputusan meminta catatan atau alasan yang sesuai.

**Verification:**
- [ ] Uji sekretariat, P2 atau pastor, dan IT admin.
- [ ] Uji queue kosong, loading, error, pagination, dan stale data.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 3, 9, and 12.

**Files likely touched:**
- `src/app/(dashboard)/approvals/page.tsx`
- `src/components/approvals/BookingApprovalsTab.tsx`
- `src/components/approvals/ServiceApprovalsTab.tsx`
- `src/components/approvals/ApprovalChecklist.tsx`
- `src/components/approvals/ApprovalQueueItem.tsx`

**Estimated scope:** Medium.

## Task 14: Redesign data booking dan pelayanan

**Description:** Terapkan toolbar, responsive data view, pagination, dan aksi edit yang konsisten untuk data operasional.

**Acceptance criteria:**
- [ ] Kolom dipilih berdasarkan keputusan staf, bukan template Name Status Date Actions.
- [ ] Mobile list tetap menyediakan detail dan tindakan utama.
- [ ] Filter dan pagination tersimpan pada URL.

**Verification:**
- [ ] Uji data padat, teks panjang, hasil kosong, dan permission.
- [ ] Uji edit booking serta edit pelayanan.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 2, 3, and 13.

**Files likely touched:**
- `src/app/(dashboard)/admin/data/page.tsx`
- `src/components/admin/AllBookingsTable.tsx`
- `src/components/admin/AllServicesTable.tsx`
- `src/components/admin/EditBookingDialog.tsx`
- `src/components/admin/EditIntensiMisaDialog.tsx`

**Estimated scope:** Medium.

## Phase 6: Administration

## Task 15: Redesign users, rooms, dan master data admin

**Description:** Samakan pola CRUD, form, toolbar, responsive list, dan confirmation untuk entitas administrasi inti.

**Acceptance criteria:**
- [ ] Setiap halaman memakai urutan page header, action, filter, result, pagination.
- [ ] Form panjang tidak dipaksa ke dialog sempit.
- [ ] Delete atau deactivate menjelaskan objek dan konsekuensi.

**Verification:**
- [ ] Uji create, edit, validation, duplicate, delete atau deactivate.
- [ ] Uji permission IT admin versus full access role.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 1 to 3 and 14.

**Files likely touched:**
- `src/app/(dashboard)/admin/users/page.tsx`
- `src/app/(dashboard)/admin/rooms/page.tsx`
- `src/app/(dashboard)/admin/categories/page.tsx`
- `src/components/admin/ParishAreaManager.tsx`
- `src/components/admin/AdminEntityForm.tsx`

**Estimated scope:** Medium.

## Task 16: Redesign maintenance, audit, dan laporan

**Description:** Bangun layout operasional untuk konflik maintenance, penelusuran audit, dan pertanyaan laporan yang dapat ditindaklanjuti.

**Acceptance criteria:**
- [ ] Maintenance memperlihatkan dampak jadwal dan ruangan.
- [ ] Audit dapat dipindai berdasarkan aktor, aksi, objek, waktu, dan perubahan.
- [ ] Setiap chart laporan menjawab pertanyaan tertulis dan memiliki alternatif tabel atau teks.

**Verification:**
- [ ] Uji date range, filter, pagination, export, dan empty report.
- [ ] Uji chart contrast dan keyboard access.
- [ ] Jalankan focused lint, typecheck, dan export check.

**Dependencies:** Tasks 1 to 3 and 14.

**Files likely touched:**
- `src/app/(dashboard)/admin/maintenance/page.tsx`
- `src/app/(dashboard)/admin/audit-logs/page.tsx`
- `src/app/(dashboard)/admin/reports/page.tsx`
- `src/components/admin/IntensiMisaReport.tsx`
- `src/components/reports/ReportSection.tsx`

**Estimated scope:** Medium.

## Task 17: Redesign notifikasi dan profil

**Description:** Kelompokkan notifikasi berdasarkan waktu dan pisahkan profil menjadi identitas, keanggotaan, kontak, dan keamanan.

**Acceptance criteria:**
- [ ] Notifikasi menjelaskan perubahan dan tujuan ketika dibuka.
- [ ] Push settings tidak bercampur dengan feed notifikasi.
- [ ] Form profil dan password memiliki feedback serta validasi yang jelas.

**Verification:**
- [ ] Uji unread, mark read, mark all, empty, dan push unsupported.
- [ ] Uji update profile dan password mismatch.
- [ ] Jalankan focused lint dan typecheck.

**Dependencies:** Tasks 1 to 3.

**Files likely touched:**
- `src/app/(dashboard)/notifications/page.tsx`
- `src/app/(dashboard)/profile/page.tsx`
- `src/components/layout/Header.tsx`
- `src/components/notifications/PushNotificationSettings.tsx`
- `src/components/profile/SecurityForm.tsx`

**Estimated scope:** Medium.

## Phase 7: Quality Gate

## Task 18: Jalankan regression, accessibility, dan responsive gate

**Description:** Verifikasi seluruh role, route, breakpoint, state, serta alur sebelum redesign dinyatakan selesai.

**Acceptance criteria:**
- [ ] Semua 23 route dan alur utama lolos role serta state matrix.
- [ ] Tidak ada overflow, kontrol mati, console error, atau fokus yang hilang.
- [ ] Lint, typecheck, dan build berhasil.

**Verification:**
- [ ] Browser click-through pada 320, 375, 768, 1024, dan 1440 px.
- [ ] Keyboard-only serta accessibility tree review.
- [ ] Catat hasil delivery gate dengan bukti per item.

**Dependencies:** Tasks 1 to 17.

**Files likely touched:**
- `tasks/redesign-verification.md`
- Test files yang sudah tersedia dan relevan

**Estimated scope:** Medium.

## Checkpoint: Complete

- [ ] Semua acceptance criteria terpenuhi.
- [ ] Seluruh role dan breakpoint utama diperiksa.
- [ ] Tidak ada data atau klaim yang dibuat-buat.
- [ ] Delivery gate bersih dan siap review pemilik produk.
