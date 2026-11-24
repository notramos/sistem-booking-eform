'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { TooltipCell } from '@/components/booking/TooltipCell';
import { MobileCalendarView } from '@/components/booking/MobileCalendarView';
import { PageHeader } from '@/components/layout/PageHeader';
import { useCalendarEvents } from '@/hooks/useBookings';
import { useAuth } from '@/hooks/useAuth';
import { useHolidays } from '@/hooks/useHolidays';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Clock, MapPin, Eye, CalendarPlus, Info, ScrollText, DoorOpen, ListChecks, FileCheck2, BellRing, List } from 'lucide-react';
import { getStatusColor, getStatusLabel, getMaxBookableDate } from '@/lib/utils';
import { BOOKING_MIN_ADVANCE_DAYS, OPERATING_HOURS, TATA_TERTIB_TEXT } from '@/lib/constants';
import {
  DAY_NAMES,
  formatCalendarTime as formatTime,
  formatLocalDate,
  getMonthDays,
  isSameCalendarDay as isSameDay,
  MONTH_NAMES,
} from '@/lib/calendar';
import type { CalendarEvent } from '@/types';

function toDateStr(iso: string) {
  return iso.slice(0, 10);
}

function calendarEventColor(event: CalendarEvent) {
  if (event.status === 'completed') return 'hsl(var(--muted-foreground))';
  if (event.room.toLowerCase().includes('auditorium')) return 'hsl(var(--info))';
  return 'hsl(var(--success))';
}

export default function CalendarPage() {
  const { hasAnyRole } = useAuth();
  const canViewAll = hasAnyRole(['sekretariat', 'p2', 'pastor', 'it_admin']);
  const router = useRouter();
  const today = useMemo(() => new Date(), []);
  const [currentDate, setCurrentDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string>(() => formatLocalDate(today));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mobileMonthOpen, setMobileMonthOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'agenda'>('calendar');
  // Booking selesai tetap terlihat sebagai riwayat, dengan warna tersendiri.

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;

  const { data: rawEvents, isLoading, isError, refetch } = useCalendarEvents(yearStart, yearEnd);
  const holidays = useHolidays(year);

  const events = useMemo(() => (rawEvents as CalendarEvent[] | undefined) ?? [], [rawEvents]);

  // Tanggal paling awal yang boleh dibooking (minimal H+7), untuk mute sel & gating tombol.
  const minDateStr = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + BOOKING_MIN_ADVANCE_DAYS);
    return formatLocalDate(d);
  }, [today]);
  // Batas atas: akhir tahun berjalan, kecuali mulai November naik ke akhir tahun depan.
  const maxDate = useMemo(() => getMaxBookableDate(), []);
  const maxDateStr = useMemo(() => formatLocalDate(maxDate), [maxDate]);
  const isBookableDate = (dateStr: string) => dateStr >= minDateStr && dateStr <= maxDateStr;
  // Tanggal lampau tetap dapat dibuka untuk melihat histori, tetapi tanggal
  // hari ini sampai H+7 diberi penanda netral karena belum dapat dipesan.
  const todayStr = useMemo(() => formatLocalDate(today), [today]);
  const isPastDate = (dateStr: string) => dateStr < todayStr;

  const filteredEvents = useMemo(() => events.filter((e) => e.status === 'approved' || e.status === 'completed'), [events]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of filteredEvents) {
      const key = toDateStr(event.start);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(event);
    }
    return map;
  }, [filteredEvents]);

  const eventsOnSelectedDate = eventsByDate.get(selectedDate) ?? [];

  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  // Bulan lampau tetap dapat dibuka untuk melihat histori; pembatasan hanya
  // berlaku untuk bulan mendatang yang melewati batas pemesanan.
  const canGoPrev = true;
  const canGoNext = !(year > maxDate.getFullYear() || (year === maxDate.getFullYear() && month >= maxDate.getMonth()));

  const agendaEvents = useMemo(
    () => filteredEvents
      .filter((event) => {
        const date = toDateStr(event.start);
        return date.startsWith(`${year}-`) && date.slice(5, 7) === String(month + 1).padStart(2, '0');
      })
      .sort((a, b) => a.start.localeCompare(b.start)),
    [filteredEvents, month, year]
  );

  function navigate(delta: number) {
    setCurrentDate(new Date(year, month + delta, 1));
  }

  function goToday() {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(formatLocalDate(today));
  }

  function selectDate(date: string) {
    const [selectedYear, selectedMonth] = date.split('-').map(Number);
    setSelectedDate(date);
    setCurrentDate(new Date(selectedYear, selectedMonth - 1, 1));
  }

  const anyPanelOpen = sheetOpen || mobileMonthOpen || showGuide || showRules || legendOpen;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Jangan bajak panah saat user sedang mengetik atau sedang membaca panel
      // yang terbuka di atas kalender.
      const target = e.target as HTMLElement | null;
      if (target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '')) return;
      if (anyPanelOpen) return;

      if (e.key === 'ArrowLeft' && canGoPrev) setCurrentDate(new Date(year, month - 1, 1));
      else if (e.key === 'ArrowRight' && canGoNext) setCurrentDate(new Date(year, month + 1, 1));
      else return;

    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [year, month, canGoPrev, canGoNext, anyPanelOpen]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Peminjaman Ruangan"
        description="Lihat jadwal, periksa ketersediaan, dan ajukan peminjaman ruangan paroki."
        actions={(
          <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <Button variant="outline" size="sm" onClick={() => setShowGuide(true)}>
            <ListChecks aria-hidden /> Cara Memesan
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowRules(true)}>
            <ScrollText aria-hidden /> Tata Tertib
          </Button>
          <Button asChild>
            <Link href={`/booking/new?date=${minDateStr}`}>
              <Plus aria-hidden /> Ajukan Booking
            </Link>
          </Button>
          </div>
        )}
      >
        {!canViewAll && (
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Jadwal booking yang disetujui dan selesai dapat dilihat. Detail hanya tersedia untuk booking Anda sendiri.
          </p>
        )}
      </PageHeader>

      <div className="sm:hidden">
        {isLoading ? (
          <div className="-mx-4 border-y bg-card py-12">
            <Spinner size="lg" center label="Memuat jadwal..." />
          </div>
        ) : isError ? (
          <div className="-mx-4 border-y bg-card px-4 py-8">
            <ErrorState message="Gagal memuat jadwal kalender." onRetry={() => refetch()} />
          </div>
        ) : (
          <MobileCalendarView
            selectedDate={selectedDate}
            today={todayStr}
            minDate={minDateStr}
            maxDate={maxDateStr}
            visibleMonth={currentDate}
            eventsByDate={eventsByDate}
            holidays={holidays}
            monthOpen={mobileMonthOpen}
            canGoNextMonth={canGoNext}
            onMonthOpenChange={setMobileMonthOpen}
            onNavigateVisibleMonth={navigate}
            onSelectDate={selectDate}
            onShowGuide={() => setShowGuide(true)}
            onShowRules={() => setShowRules(true)}
          />
        )}
      </div>

      {/* Calendar */}
      <Card className="hidden sm:block">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <Button variant="outline" size="icon" onClick={() => navigate(-1)} disabled={!canGoPrev} aria-label="Bulan sebelumnya">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold text-foreground min-w-[140px] sm:min-w-[180px] text-center">
                {MONTH_NAMES[month]} {year}
              </h2>
              <Button variant="outline" size="icon" onClick={() => navigate(1)} disabled={!canGoNext} aria-label="Bulan berikutnya">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <div className="flex rounded-lg border bg-muted/30 p-0.5" role="tablist" aria-label="Tampilan jadwal">
                <Button
                  type="button"
                  variant={viewMode === 'calendar' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setViewMode('calendar')}
                  aria-selected={viewMode === 'calendar'}
                >
                  <CalendarDays className="mr-1.5 h-3.5 w-3.5" /> Kalender
                </Button>
                <Button
                  type="button"
                  variant={viewMode === 'agenda' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setViewMode('agenda')}
                  aria-selected={viewMode === 'agenda'}
                >
                  <List className="mr-1.5 h-3.5 w-3.5" /> Agenda
                </Button>
              </div>
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setLegendOpen((v) => !v)}
                  aria-label="Keterangan warna"
                >
                  <Info className="w-4 h-4" />
                </Button>
                {legendOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setLegendOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 z-50 w-56 max-w-[calc(100vw-2rem)] rounded-lg border bg-popover text-popover-foreground shadow-lg p-3 space-y-2 text-sm">
                      <p className="font-medium text-xs text-muted-foreground mb-1">Keterangan</p>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" /> Booking Disetujui
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-info inline-block" /> Auditorium Disetujui
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground inline-block" /> Booking Selesai
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30 inline-block" /> Belum bisa dipesan (H+{BOOKING_MIN_ADVANCE_DAYS})
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" /> Hari Libur Nasional
                      </span>
                    </div>
                  </>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={goToday}>
                <CalendarDays className="w-4 h-4 mr-1" /> Hari Ini
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Spinner size="lg" center label="Memuat jadwal..." />
          ) : isError ? (
            <ErrorState message="Gagal memuat jadwal kalender." onRetry={() => refetch()} />
          ) : (
            <>
            {viewMode === 'calendar' ? (
              <>
              {/* Day headers */}
              <div className="grid grid-cols-7 mb-1">
                {DAY_NAMES.map((name) => (
                  <div key={name} className="text-center text-xs font-medium text-muted-foreground py-2">
                    {name}
                  </div>
                ))}
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 border-t border-l border-border">
                {days.map((dayNum, idx) => {
                  if (dayNum === null) {
                    return <div key={`empty-${idx}`} className="border-r border-b border-border p-1.5 min-h-[64px] sm:min-h-[88px] bg-muted/20" />;
                  }

                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const dayEvents = eventsByDate.get(dateStr) ?? [];
                  const isToday = isSameDay(new Date(year, month, dayNum), today);
                  const isSelected = selectedDate === dateStr;
                  const dow = new Date(year, month, dayNum).getDay();
                  const holiday = holidays.get(dateStr);
                  const isRed = dow === 0 || !!holiday; // Minggu atau libur nasional = tanggal merah, warna sama
                  const bookable = isBookableDate(dateStr);
                  const maxVisible = 3;
                  const visibleEvents = dayEvents.slice(0, maxVisible);
                  const overflow = dayEvents.length - maxVisible;

                  const isPast = isPastDate(dateStr);
                  const isTooSoon = !isPast && !bookable;

                  return (
                    <div
                      key={dateStr}
                      title={holiday?.name}
                      className={`relative border-r border-b border-border p-1.5 min-h-[64px] sm:min-h-[88px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-success-subtle hover:bg-success-subtle/75'
                          : isTooSoon
                            ? 'bg-muted/35 hover:bg-muted/55'
                            : isPast && isRed
                              ? 'bg-muted/45 hover:bg-muted/65'
                            : isPast
                              ? 'bg-muted/30 hover:bg-muted/45'
                          : isToday
                            ? 'bg-success-subtle/70 hover:bg-success-subtle'
                              : isRed
                                ? 'bg-warning-subtle/75 hover:bg-warning-subtle'
                              : 'hover:bg-accent/60'
                      } ${isToday ? 'ring-2 ring-success ring-inset' : ''} ${isTooSoon ? 'text-muted-foreground' : ''}`}
                      onClick={() => {
                        setSelectedDate(dateStr);
                        // Tanggal lampau tetap bisa dibuka untuk melihat riwayat — tak perlu
                        // toast "terlalu dekat" yang justru menyesatkan di konteks itu.
                        if (!bookable && !isPast) {
                          toast.info(`Tanggal ini terlalu dekat. Booking minimal H+${BOOKING_MIN_ADVANCE_DAYS} (mulai ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(minDateStr + 'T00:00:00'))}).`);
                        }
                        setSheetOpen(true);
                      }}
                    >
                      {holiday && (
                        <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-warning shrink-0" aria-hidden />
                      )}
                      <div className={`absolute top-1 right-1 text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday
                          ? 'bg-success text-success-foreground'
                            : isRed
                              ? 'text-warning'
                            : isTooSoon
                              ? 'text-muted-foreground'
                              : 'text-foreground'
                      }`}>
                        {dayNum}
                      </div>
                      {/* Mobile: cuma indikator titik (teks event tidak muat di lebar sel ~48px) — tap tanggal buka agenda di Sheet. */}
                      {dayEvents.length > 0 && (
                        <div className="flex flex-wrap gap-0.5 pt-6 sm:hidden">
                          {dayEvents.slice(0, 4).map((event) => (
                            <span
                              key={event.id}
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: calendarEventColor(event) }}
                              aria-hidden
                            />
                          ))}
                          {dayEvents.length > 4 && (
                            <span className="text-[9px] leading-none text-muted-foreground">
                              +{dayEvents.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="hidden sm:block space-y-0.5 pt-0.5 pr-6">
                        {visibleEvents.map((event) => (
                          <TooltipCell key={event.id} event={event} />
                        ))}
                        {overflow > 0 && (
                          <span className="block text-[10px] font-medium px-1 text-muted-foreground">
                            +{overflow} lainnya
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              </>
            ) : (
              <div className="space-y-2">
                <div className="rounded-lg border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
                  Agenda {MONTH_NAMES[month]} {year}. Tanggal lampau tetap dapat dilihat, tetapi hanya tanggal mulai H+{BOOKING_MIN_ADVANCE_DAYS} yang dapat dipesan.
                </div>
                {agendaEvents.length === 0 ? (
                  <EmptyState icon={CalendarDays} title="Belum ada jadwal" description="Tidak ada booking disetujui atau selesai pada bulan ini." />
                ) : (
                  <div className="divide-y rounded-lg border">
                    {agendaEvents.map((event) => {
                      const eventDate = toDateStr(event.start);
                      const eventDay = new Date(`${eventDate}T00:00:00`);
                      const canOpen = event.can_view_detail;
                      return (
                        <button
                          key={event.id}
                          type="button"
                          disabled={!canOpen}
                          onClick={() => canOpen && router.push(`/booking/${event.booking_id ?? event.id}`)}
                          className="flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-muted/40 disabled:cursor-default"
                        >
                          <div className="flex w-12 shrink-0 flex-col items-center rounded-md border bg-background py-1">
                            <span className="text-[10px] uppercase text-muted-foreground">{DAY_NAMES[eventDay.getDay()]}</span>
                            <span className="text-lg font-semibold leading-none">{eventDay.getDate()}</span>
                          </div>
                          <span className="h-9 w-1 shrink-0 rounded-full" style={{ backgroundColor: calendarEventColor(event) }} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{event.title}</p>
                            <p className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatTime(event.start_time)}–{formatTime(event.end_time)}</span>
                              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{event.room}</span>
                            </p>
                          </div>
                          <Badge className={`${getStatusColor(event.status)} shrink-0 text-[10px]`}>
                            {event.extendedProps?.status_label ?? getStatusLabel(event.status)}
                          </Badge>
                          {canOpen && <Eye className="h-4 w-4 shrink-0 text-muted-foreground" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Panduan cara memesan ruangan */}
      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent className="max-w-2xl" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-primary" /> Cara Memesan Ruangan
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <DoorOpen className="w-4 h-4" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-foreground">1. Cek Ketersediaan</p>
                <p className="text-muted-foreground mt-0.5">Lihat kalender atau cari ruangan di menu Ruangan sesuai kapasitas & fasilitas yang dibutuhkan.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <CalendarPlus className="w-4 h-4" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-foreground">2. Isi Form Booking</p>
                <p className="text-muted-foreground mt-0.5">Klik tanggal di kalender atau tombol Booking Baru, lalu isi judul kegiatan, tanggal, jam, dan jumlah peserta.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-foreground">3. Ajukan & Tunggu Review</p>
                <p className="text-muted-foreground mt-0.5">Booking diajukan minimal H+{BOOKING_MIN_ADVANCE_DAYS}, lalu ditinjau bertahap oleh Sekretariat dan Admin.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <BellRing className="w-4 h-4" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-foreground">4. Dapat Notifikasi</p>
                <p className="text-muted-foreground mt-0.5">Setelah disetujui/ditolak, cek Notifikasi. Booking disetujui langsung muncul di kalender ini.</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tata tertib & ketentuan booking */}
      <Dialog open={showRules} onOpenChange={setShowRules}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-primary" /> Tata Tertib & Ketentuan Booking Ruangan
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <ul className="list-disc pl-5 space-y-1">
              <li>Booking harus diajukan minimal <strong className="text-foreground">H+{BOOKING_MIN_ADVANCE_DAYS}</strong>, maksimal sampai <strong className="text-foreground">31 Desember {maxDate.getFullYear()}</strong>.</li>
              <li>Jam operasional ruangan: <strong className="text-foreground">{OPERATING_HOURS.open} – {OPERATING_HOURS.close}</strong>.</li>
              <li>Booking baru berlaku setelah disetujui oleh Sekretariat dan/atau Admin — status &quot;Menunggu Review&quot; belum berarti ruangan terkonfirmasi.</li>
            </ul>
            <div className="border-t pt-3 space-y-1">
              {TATA_TERTIB_TEXT.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Agenda — panel geser dari kanan, muncul saat tanggal diklik */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} side="responsive" label="Agenda booking tanggal terpilih">
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {selectedDate
                ? `Agenda — ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(selectedDate + 'T00:00:00'))}${holidays.get(selectedDate) ? ` · ${holidays.get(selectedDate)!.name}` : ''}`
                : 'Agenda'}
            </SheetTitle>
            <SheetClose onClick={() => setSheetOpen(false)} />
          </SheetHeader>

          {selectedDate && eventsOnSelectedDate.length > 0 ? (
            <ScrollArea className="flex-1">
              <div className="space-y-0">
                {eventsOnSelectedDate.map((event, index) => (
                  <div key={event.id}>
                    {index > 0 && <Separator />}
                    <button
                      type="button"
                      disabled={!event.can_view_detail}
                      onClick={() => router.push(`/booking/${event.booking_id ?? event.id}`)}
                      className="w-full flex items-start gap-3 py-3 text-left hover:bg-muted/50 transition-colors rounded-md px-2 -mx-2"
                    >
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm font-medium truncate">{event.title}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {formatTime(event.start_time)} - {formatTime(event.end_time)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {event.room}
                          </span>
                        </div>
                        <Badge className={getStatusColor(event.status)}>
                          {event.extendedProps?.status_label ?? getStatusLabel(event.status)}
                        </Badge>
                        {!event.can_view_detail && <p className="text-xs text-muted-foreground">Detail hanya untuk pemilik booking dan staf berwenang.</p>}
                      </div>
                      {event.can_view_detail && <Eye className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : selectedDate ? (
            <EmptyState icon={CalendarDays} title="Tidak ada booking disetujui atau selesai pada tanggal ini" description="Cek slot yang tersedia saat memilih ruangan dan jam peminjaman." />
          ) : (
            <EmptyState icon={CalendarDays} title="Klik tanggal pada kalender untuk melihat jadwal" />
          )}

          {selectedDate && isBookableDate(selectedDate) && (
            <div className="sticky bottom-0 bg-background pt-3 border-t mt-auto">
              <Button className="w-full" onClick={() => router.push(`/booking/new?date=${selectedDate}`)}>
                <CalendarPlus className="w-4 h-4 mr-1.5" /> Booking di tanggal ini
              </Button>
            </div>
          )}
          {selectedDate && !isBookableDate(selectedDate) && (
            <div className="sticky bottom-0 bg-background pt-3 border-t mt-auto">
              <p className="text-xs text-muted-foreground">
                {isPastDate(selectedDate)
                  ? 'Tanggal ini sudah lewat — hanya bisa dilihat, tidak bisa dipesan.'
                  : `Tanggal ini terlalu dekat untuk dipesan (minimal H+${BOOKING_MIN_ADVANCE_DAYS} dari hari ini).`}
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
