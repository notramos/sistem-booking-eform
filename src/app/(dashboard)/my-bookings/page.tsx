'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMyBookings } from '@/hooks/useBookings';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Pagination } from '@/components/ui/pagination';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDate, formatTime, getStatusColor, getStatusLabel, getRoomDisplayLabel, cn } from '@/lib/utils';
import { PURPOSE_LABELS } from '@/lib/constants';
import { CalendarDays, Clock, MapPin, Calendar, Search, Tag, Users, SlidersHorizontal, X, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function MyBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useMyBookings(statusFilter || undefined, page, search || undefined);

  const meta = data?.meta;
  const bookings = useMemo(() => data?.data ?? [], [data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setStatusFilter('');
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const hasFilters = Boolean(statusFilter || searchInput);

  const statuses = [
    { value: '', label: 'Semua' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'sekretariat_review', label: 'Ditinjau Sekretariat' },
    { value: 'admin_review', label: 'Ditinjau Admin' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
    { value: 'cancelled', label: 'Dibatalkan' },
    { value: 'completed', label: 'Selesai' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        context="Peminjaman ruangan"
        title="Booking saya"
        description="Pantau jadwal, ruangan, dan status setiap pengajuan peminjaman."
        actions={<Button asChild><Link href="/rooms"><Calendar aria-hidden /> Booking baru</Link></Button>}
      />

      <Card className="border-border/80 bg-muted/[0.12] shadow-sm">
        <CardContent className="p-4 sm:p-5 sm:pt-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Cari & Filter Booking</p>
              <p className="text-xs text-muted-foreground">Temukan peminjaman berdasarkan peminjam atau status.</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end">
            <div className="space-y-1">
              <label htmlFor="booking-search" className="text-xs font-medium text-muted-foreground">Pencarian</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="booking-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Cari nama peminjam..."
                  className="h-10 bg-background pl-9 pr-9"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian"
                    onClick={() => setSearchInput('')}
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <Select
              id="booking-status"
              label="Status"
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="h-10 bg-background"
            >
              {statuses.map((status) => <option key={status.value || 'all'} value={status.value}>{status.label}</option>)}
            </Select>

            <Button
              type="button"
              variant="ghost"
              onClick={resetFilters}
              disabled={!hasFilters}
              className="h-10 justify-center text-muted-foreground sm:px-3"
            >
              <X className="mr-1.5 h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Memuat daftar booking">
          {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-44 rounded-lg" />)}
        </div>
      ) : isError && !data ? (
        <Card><CardContent><ErrorState title="Booking gagal dimuat" message="Periksa koneksi Anda dan coba lagi." onRetry={() => void refetch()} /></CardContent></Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={hasFilters ? 'Booking tidak ditemukan' : 'Belum ada booking'}
          description={hasFilters ? 'Coba ubah kata pencarian atau status yang dipilih.' : 'Peminjaman yang Anda ajukan akan tampil di halaman ini.'}
          action={hasFilters ? { label: 'Reset Filter', onClick: resetFilters } : { label: 'Booking Sekarang', href: '/rooms' }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bookings.map((booking) => {
            return (
              <Link
                key={booking.id}
                href={`/booking/${booking.id}`}
                className="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
              <Card className="flex h-full flex-col transition-colors group-hover:border-primary/50">
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-muted-foreground">Peminjam</p>
                      <h3 className="mt-1 break-words text-base font-semibold text-foreground">{booking.title}</h3>
                    </div>
                    <Badge className={cn(getStatusColor(booking.status), 'max-w-full shrink-0 whitespace-normal text-center')}>
                      {getStatusLabel(booking.status)}
                    </Badge>
                  </div>

                  {booking.service_details && (
                    <Badge variant="outline" className="mt-1.5 self-start">Pelayanan Gereja</Badge>
                  )}
                  {booking.booking_type === 'rutin' && (
                    <Badge variant="outline" className="mt-1.5 self-start">
                      Rutin · {booking.recurring_dates?.length ?? 0} tanggal
                    </Badge>
                  )}

                  <p className="mt-4 flex min-w-0 items-start gap-2 text-sm text-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="min-w-0 break-words font-medium">
                      {getRoomDisplayLabel(booking.room) || 'Ruangan belum tersedia'}
                      {(booking.room?.building || booking.room?.floor) && (
                        <span className="font-normal text-muted-foreground">
                          {' · '}{booking.room?.building}{booking.room?.floor ? ` Lt.${booking.room.floor}` : ''}
                        </span>
                      )}
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
                      {booking.booking_type === 'rutin' && booking.recurring_dates && booking.recurring_dates.length > 1
                        ? `${formatDate(booking.recurring_dates[0])} – ${formatDate(booking.recurring_dates[booking.recurring_dates.length - 1])}`
                        : formatDate(booking.booking_date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 shrink-0" aria-hidden />
                      {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                    </span>
                    {booking.purpose_type && (
                      <span className="flex items-center gap-1.5">
                        <Tag className="h-4 w-4 shrink-0" aria-hidden />
                        {PURPOSE_LABELS[booking.purpose_type] ?? booking.purpose_type}
                      </span>
                    )}
                    {booking.expected_attendees != null && (
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 shrink-0" aria-hidden />
                        {booking.expected_attendees} peserta
                      </span>
                    )}
                  </div>
                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between border-t pt-3 text-sm font-semibold text-primary">
                      <span>Lihat detail booking</span>
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </div>
                  </div>
                </CardContent>
              </Card>
              </Link>
            );
          })}
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} itemLabel="booking" />
    </div>
  );
}
