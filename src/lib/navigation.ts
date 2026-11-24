interface PageContext {
  title: string;
  section: string;
}

const pageContexts: Array<{ match: (pathname: string) => boolean; context: PageContext }> = [
  { match: (path) => path === '/dashboard', context: { title: 'Beranda', section: 'AlbertusKU' } },
  { match: (path) => path === '/booking/calendar', context: { title: 'Peminjaman Ruangan', section: 'Layanan' } },
  { match: (path) => path === '/booking/new', context: { title: 'Ajukan Booking', section: 'Peminjaman Ruangan' } },
  { match: (path) => path.startsWith('/booking/'), context: { title: 'Detail Booking', section: 'Peminjaman Ruangan' } },
  { match: (path) => path === '/my-bookings', context: { title: 'Booking Saya', section: 'Pengajuan' } },
  { match: (path) => path === '/rooms', context: { title: 'Ruangan', section: 'Layanan' } },
  { match: (path) => path.startsWith('/rooms/'), context: { title: 'Detail Ruangan', section: 'Ruangan' } },
  { match: (path) => path === '/layanan-umat', context: { title: 'Pelayanan Umat', section: 'Layanan' } },
  { match: (path) => path === '/layanan-umat/new', context: { title: 'Ajukan Pelayanan', section: 'Pelayanan Umat' } },
  { match: (path) => path.startsWith('/layanan-umat/'), context: { title: 'Detail Pelayanan', section: 'Pelayanan Umat' } },
  { match: (path) => path === '/approvals', context: { title: 'Persetujuan', section: 'Operasional' } },
  { match: (path) => path === '/notifications', context: { title: 'Notifikasi', section: 'Akun' } },
  { match: (path) => path === '/profile', context: { title: 'Profil Saya', section: 'Akun' } },
  { match: (path) => path === '/admin/data', context: { title: 'Data Booking & Pelayanan', section: 'Operasional' } },
  { match: (path) => path === '/admin/reports', context: { title: 'Laporan', section: 'Operasional' } },
  { match: (path) => path === '/admin/users', context: { title: 'Kelola Pengguna', section: 'Administrasi' } },
  { match: (path) => path === '/admin/rooms', context: { title: 'Kelola Ruangan', section: 'Administrasi' } },
  { match: (path) => path === '/admin/categories', context: { title: 'Master Data', section: 'Administrasi' } },
  { match: (path) => path === '/admin/maintenance', context: { title: 'Jadwal Maintenance', section: 'Administrasi' } },
  { match: (path) => path === '/admin/audit-logs', context: { title: 'Audit Log', section: 'Administrasi' } },
];

export function getPageContext(pathname: string): PageContext {
  return pageContexts.find(({ match }) => match(pathname))?.context ?? {
    title: 'AlbertusKU',
    section: 'Paroki Santo Albertus Agung',
  };
}
