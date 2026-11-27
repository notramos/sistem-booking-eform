'use client';

import Link from 'next/link';
import { ArrowRight, CalendarDays, CheckSquare, DoorOpen, Heart, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMyBookings, usePendingBookings } from '@/hooks/useBookings';
import { useCongregationServices } from '@/hooks/useCongregationServices';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, getStatusColor, getStatusLabel, cn } from '@/lib/utils';

const STAFF_ROLES = ['sekretariat', 'p2', 'pastor', 'it_admin'];

function ActionLink({ href, icon: Icon, title, description }: { href: string; icon: typeof CalendarDays; title: string; description: string }) {
  return (
    <Link href={href} className="group flex min-h-20 items-center gap-4 border-b px-4 py-3 last:border-b-0 hover:bg-accent/60 sm:px-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" aria-hidden /></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold text-foreground">{title}</span><span className="mt-0.5 block text-sm text-muted-foreground">{description}</span></span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
    </Link>
  );
}

export default function DashboardPage() {
  const { user, hasAnyRole } = useAuth();
  const isStaff = hasAnyRole(STAFF_ROLES);
  const { data: myBookings, isLoading: bookingsLoading, isError: bookingsError, refetch: refetchBookings } = useMyBookings(undefined, 1, undefined, 4);
  const { data: pendingServices, isLoading: servicesLoading, isError: servicesError } = useCongregationServices({ status: 'pending', approval_queue: true, page: 1 });
  const { data: pendingBookings, isLoading: pendingLoading, isError: pendingError } = usePendingBookings(isStaff, 1);
  const bookingItems = myBookings?.data ?? [];
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Anda';

  return (
    <div className="space-y-8">
      <PageHeader
        context="Beranda"
        title={`Selamat datang, ${firstName}`}
        description={isStaff ? 'Lihat pekerjaan yang perlu ditangani dan akses layanan operasional paroki.' : 'Ajukan pelayanan, cari ruangan, dan pantau pengajuan Anda dari satu tempat.'}
        actions={<Button asChild><Link href="/booking/calendar"><Plus aria-hidden /> Ajukan booking</Link></Button>}
      />

      {isStaff && (
        <section aria-labelledby="work-queue-title">
          <div className="mb-3"><h2 id="work-queue-title" className="text-lg font-semibold text-foreground">Perlu ditangani</h2><p className="text-sm text-muted-foreground">Antrean yang masih menunggu keputusan petugas.</p></div>
          <div className="divide-y rounded-lg border bg-card">
            <Link href="/approvals" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-accent/60 sm:px-5">
              <CheckSquare className="h-5 w-5 text-primary" aria-hidden /><span className="flex-1 font-medium">Booking menunggu persetujuan</span>
              {pendingLoading ? <Skeleton className="h-6 w-10" /> : pendingError && !pendingBookings ? <span className="text-xs text-destructive">Gagal dimuat</span> : <Badge variant="warning">{pendingBookings?.meta?.total ?? 0}</Badge>}
              <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
            <Link href="/approvals" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-accent/60 sm:px-5">
              <Heart className="h-5 w-5 text-primary" aria-hidden /><span className="flex-1 font-medium">Pelayanan menunggu persetujuan</span>
              {servicesLoading ? <Skeleton className="h-6 w-10" /> : servicesError && !pendingServices ? <span className="text-xs text-destructive">Gagal dimuat</span> : <Badge variant="warning">{pendingServices?.meta?.total ?? 0}</Badge>}
              <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
          </div>
        </section>
      )}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
        <section aria-labelledby="recent-title">
          <div className="mb-3 flex items-end justify-between gap-3"><div><h2 id="recent-title" className="text-lg font-semibold text-foreground">Booking terbaru</h2><p className="text-sm text-muted-foreground">Jadwal dan status peminjaman ruangan Anda.</p></div><Link href="/my-bookings" className="text-sm font-semibold text-primary hover:underline">Lihat semua</Link></div>
          <div className="divide-y rounded-lg border bg-card">
            {bookingsLoading ? Array.from({ length: 3 }).map((_, index) => <div key={index} className="p-4"><Skeleton className="h-5 w-2/3" /><Skeleton className="mt-2 h-4 w-1/2" /></div>) : bookingsError && !myBookings ? (
              <div className="space-y-3 p-6 text-center" role="alert"><p className="text-sm text-muted-foreground">Booking terbaru belum dapat dimuat.</p><Button variant="outline" onClick={() => void refetchBookings()}>Coba lagi</Button></div>
            ) : bookingItems.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">Belum ada booking. Pilih tanggal dari kalender untuk memulai.</div>
            ) : bookingItems.slice(0, 4).map((booking) => (
              <Link key={booking.id} href={`/booking/${booking.id}`} className="flex items-start gap-3 px-4 py-4 hover:bg-accent/60 sm:px-5">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 flex-1"><span className="block truncate font-medium text-foreground">{booking.title}</span><span className="mt-1 block text-xs text-muted-foreground">{formatDate(booking.booking_date)} · {booking.room?.name || 'Ruangan belum tersedia'}</span></span>
                <Badge className={cn(getStatusColor(booking.status), 'shrink-0')}>{getStatusLabel(booking.status)}</Badge>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="quick-actions-title">
          <div className="mb-3"><h2 id="quick-actions-title" className="text-lg font-semibold text-foreground">Akses cepat</h2><p className="text-sm text-muted-foreground">Pilih kebutuhan yang ingin diselesaikan.</p></div>
          <div className="rounded-lg border bg-card">
            <ActionLink href="/layanan-umat" icon={Heart} title="Pelayanan umat" description="Pilih layanan atau pantau permohonan." />
            <ActionLink href="/booking/calendar" icon={CalendarDays} title="Kalender ruangan" description="Cari tanggal yang masih tersedia." />
            <ActionLink href="/rooms" icon={DoorOpen} title="Daftar ruangan" description="Bandingkan kapasitas dan fasilitas." />
          </div>
        </section>
      </div>
    </div>
  );
}
