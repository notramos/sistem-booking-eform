'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useRouter } from 'next/navigation';
import { addMonths, addWeeks, endOfMonth, format, startOfMonth } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { toast } from 'sonner';
import { useRoom, useRoomRecommendations } from '@/hooks/useRooms';
import { useCreateBooking, useCreateRecurringBooking, usePreviewRecurringBooking, useBooking, useUpdateBooking } from '@/hooks/useBookings';
import { useDebounce } from '@/hooks/useDebounce';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DatePicker } from '@/components/ui/date-picker';
import { Spinner } from '@/components/ui/spinner';
import { Checkbox } from '@/components/ui/checkbox';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { RoomRecommendationList } from '@/components/booking/RoomRecommendationList';
import { TimeSlotPicker } from '@/components/booking/TimeSlotPicker';
import { BOOKING_MIN_ADVANCE_DAYS, RECURRING_DURATION_OPTIONS, TATA_TERTIB_TEXT, PURPOSE_LABELS } from '@/lib/constants';
import { cn, getMaxBookableDate, getRoomDisplayName } from '@/lib/utils';
import { CalendarDays, ArrowLeft, ArrowRight, Users, Repeat, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { roomsApi } from '@/lib/api/rooms';
import { PageHeader } from '@/components/layout/PageHeader';

const BOOKING_TYPE_OPTIONS = [
  { value: 'reguler', label: 'Tidak Rutin' },
  { value: 'rutin', label: 'Rutin' },
];

const PATTERN_OPTIONS = [
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
];

interface RecurringDateEntry {
  date: string;
  available: boolean;
  reason: 'conflict' | 'maintenance' | null;
  /** Tanggal pengganti yang SUDAH dikonfirmasi tersedia — dipakai saat submit. */
  replacementDate?: string;
  /** Tanggal terakhir yang dicoba (dipakai buat mengisi DatePicker), termasuk saat gagal. */
  replacementAttempt?: string;
  replacementChecking?: boolean;
  replacementError?: string;
}

function dateBounds() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const min = new Date(t);
  min.setDate(min.getDate() + BOOKING_MIN_ADVANCE_DAYS);
  return { min, max: getMaxBookableDate() };
}

const bookingSchema = z.object({
  title: z.string().min(3, 'Nama peminjam minimal 3 karakter').max(255),
  description: z.string().optional(),
  bookingType: z.enum(['reguler', 'rutin']),
  bookingDate: z.date({ message: 'Tanggal wajib dipilih' }),
  pattern: z.enum(['weekly', 'monthly']).optional(),
  durationMonths: z.number().optional(),
  startTime: z.string().min(1, 'Waktu mulai wajib diisi'),
  endTime: z.string().min(1, 'Waktu selesai wajib diisi'),
  purposeType: z.string().min(1, 'Jenis kegiatan wajib dipilih'),
  expectedAttendees: z.string().optional(),
  notes: z.string().optional(),
}).superRefine((data, ctx) => {
  const { min } = dateBounds();

  if (data.bookingDate < min) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['bookingDate'],
      message: `Booking minimal H+${BOOKING_MIN_ADVANCE_DAYS} (paling cepat ${format(min, 'd MMM yyyy', { locale: idLocale })})`,
    });
  }

  if (data.bookingType === 'rutin') {
    if (!data.pattern) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['pattern'], message: 'Pola pengulangan wajib dipilih' });
    }
    if (!data.durationMonths) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['durationMonths'], message: 'Durasi wajib dipilih' });
    }
  }
});
type BookingForm = z.infer<typeof bookingSchema>;

export default function NewBookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preDate = searchParams.get('date');
  const preRoomId = searchParams.get('roomId'); // dukungan link legacy
  const editId = searchParams.get('edit'); // mode edit & ajukan ulang setelah revisi

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(preRoomId);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [recurringResult, setRecurringResult] = useState<{
    bookingId: string;
    occurrenceCount: number;
    skipped_count: number;
    skipped: { date: string; reason: 'conflict' | 'maintenance' }[];
  } | null>(null);

  const [datePreview, setDatePreview] = useState<RecurringDateEntry[] | null>(null);
  const [activeReplacementFor, setActiveReplacementFor] = useState<string | null>(null);
  const [dateMode, setDateMode] = useState<'auto' | 'manual'>('auto');
  const [manualDates, setManualDates] = useState<string[]>([]);
  const [manualDatePicker, setManualDatePicker] = useState(false);
  const [step, setStep] = useState(1);

  const createBooking = useCreateBooking();
  const createRecurringBooking = useCreateRecurringBooking();
  const previewRecurring = usePreviewRecurringBooking();
  const updateBooking = useUpdateBooking();
  const { data: editBooking, isLoading: loadingEditBooking } = useBooking(editId ?? '');

  const { register, handleSubmit, control, watch, setValue, trigger, formState: { errors } } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      startTime: '09:00',
      endTime: '10:00',
      bookingType: 'reguler',
      bookingDate: preDate ? new Date(preDate + 'T00:00:00') : undefined,
    },
  });

  const watchedDate = watch('bookingDate');
  const watchedStart = watch('startTime');
  const watchedEnd = watch('endTime');
  const watchedAttendees = watch('expectedAttendees');
  const watchedBookingType = watch('bookingType');
  const watchedPattern = watch('pattern');
  const watchedDuration = watch('durationMonths');
  const watchedPurpose = watch('purposeType');

  const plannedDates = useMemo(() => {
    if (watchedBookingType !== 'rutin') return [];
    if (dateMode === 'manual') return manualDates;
    if (!watchedDate || !watchedPattern || !watchedDuration) return [];

    const anchor = new Date(watchedDate);
    const maxDate = new Date(anchor.getFullYear(), 11, 31);
    const durationEnd = addMonths(anchor, watchedDuration);
    durationEnd.setDate(durationEnd.getDate() - 1);
    const end = durationEnd < maxDate ? durationEnd : maxDate;
    const dates: string[] = [];
    let current = anchor;

    while (current <= end) {
      dates.push(format(current, 'yyyy-MM-dd'));
      current = watchedPattern === 'weekly' ? addWeeks(current, 1) : addMonths(current, 1);
    }
    return dates;
  }, [dateMode, manualDates, watchedBookingType, watchedDate, watchedDuration, watchedPattern]);

  const debouncedStart = useDebounce(watchedStart, 500);
  const debouncedEnd = useDebounce(watchedEnd, 500);

  const attendeesNum = parseInt(watchedAttendees || '0', 10) || 0;
  const debouncedAttendees = useDebounce(attendeesNum, 500);

  const dateStr = watchedDate ? format(watchedDate, 'yyyy-MM-dd') : undefined;

  // Batas tanggal yang boleh dipesan (minimal H+7, maksimal akhir tahun berjalan
  // — atau tahun depan mulai November), mengikuti backend.
  const { min: minDate } = useMemo(() => dateBounds(), []);

  const { data: recommendations, isFetching: loadingRecommendations } = useRoomRecommendations(dateStr, debouncedAttendees, watchedPurpose);
  const { data: selectedRoom } = useRoom(selectedRoomId || '');

  const overCapacity = !!selectedRoom && attendeesNum > 0 && attendeesNum > selectedRoom.capacity;

  // Form ini tidak lagi punya date-picker sendiri — tanggal wajib datang dari
  // ?date= (diklik dari kalender), kecuali sedang mode edit booking yang sudah ada.
  useEffect(() => {
    if (!preDate && !editId) {
      toast.info('Pilih tanggal dari kalender terlebih dahulu.');
      router.replace('/booking/calendar');
    }
  }, [preDate, editId, router]);

  useEffect(() => {
    if (!preDate || editId) return;
    const parsed = new Date(preDate + 'T00:00:00');
    const clamped = parsed < minDate ? minDate : parsed;
    setValue('bookingDate', clamped);
    if (clamped.getTime() !== parsed.getTime()) {
      toast.info(`Tanggal pada tautan di luar rentang pemesanan, disesuaikan ke ${format(clamped, 'd MMMM yyyy', { locale: idLocale })}.`);
    }
  }, [preDate, editId, minDate, setValue]);

  // Mode edit & ajukan ulang: isi form dengan data booking yang sedang direvisi.
  useEffect(() => {
    if (!editBooking || prefilled) return;
    setValue('title', editBooking.title);
    setValue('description', editBooking.description ?? undefined);
    // booking_date dari API bisa berupa ISO penuh (mis. "2026-07-22T00:00:00.000000Z")
    // atau tanggal polos — ambil 10 karakter pertama ("YYYY-MM-DD") sebelum
    // ditempeli "T00:00:00" agar selalu jadi tengah malam waktu lokal, bukan Invalid Date.
    setValue('bookingDate', new Date(editBooking.booking_date.substring(0, 10) + 'T00:00:00'));
    setValue('startTime', editBooking.start_time.substring(0, 5));
    setValue('endTime', editBooking.end_time.substring(0, 5));
    setValue('purposeType', editBooking.purpose_type ?? 'publik');
    setValue('expectedAttendees', editBooking.expected_attendees ? String(editBooking.expected_attendees) : undefined);
    setValue('notes', editBooking.notes ?? undefined);
    setSelectedRoomId(editBooking.room_id);
    setPrefilled(true);
  }, [editBooking, prefilled, setValue]);

  // Reset status ketersediaan saat ruangan/tanggal berganti.
  useEffect(() => {
    setIsAvailable(null);
  }, [selectedRoomId, dateStr]);

  useEffect(() => {
    const check = async () => {
      if (!selectedRoomId || !watchedDate || !debouncedStart || !debouncedEnd) {
        setIsAvailable(null);
        return;
      }
      setCheckingAvailability(true);
      try {
        const res = await roomsApi.availability(selectedRoomId, format(watchedDate, 'yyyy-MM-dd'), debouncedStart, debouncedEnd, editId ?? undefined);
        setIsAvailable(res.data.data.available);
      } catch {
        setIsAvailable(null);
      } finally {
        setCheckingAvailability(false);
      }
    };
    check();
  }, [selectedRoomId, watchedDate, debouncedStart, debouncedEnd, editId]);

  // Cek ketersediaan tiap tanggal occurrence booking rutin ke backend (bukan cuma
  // hitung tanggal di client) — supaya tanggal yang bentrok bisa langsung ditawari
  // penggantian sebelum submit.
  useEffect(() => {
    if (dateMode !== 'auto' || watchedBookingType !== 'rutin' || !selectedRoomId || !watchedDate || !watchedPattern || !watchedDuration || !debouncedStart || !debouncedEnd) {
      if (dateMode === 'auto') setDatePreview(null);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await previewRecurring.mutateAsync({
          room_id: selectedRoomId,
          first_date: format(watchedDate, 'yyyy-MM-dd'),
          start_time: debouncedStart,
          end_time: debouncedEnd,
          pattern: watchedPattern,
          duration_months: watchedDuration,
        });
        if (cancelled) return;
        setDatePreview(res.data.data.dates.map((d) => ({ date: d.date, available: d.available, reason: d.reason })));
      } catch {
        if (!cancelled) setDatePreview(null);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateMode, watchedBookingType, selectedRoomId, watchedDate, watchedPattern, watchedDuration, debouncedStart, debouncedEnd]);

  // Mode manual: bangun datePreview dari daftar tanggal yang dipilih user satu-satu,
  // dicek ketersediaannya per tanggal ke backend (bukan lewat previewRecurring yang berbasis pola).
  useEffect(() => {
    if (dateMode !== 'manual' || watchedBookingType !== 'rutin' || !selectedRoomId || !debouncedStart || !debouncedEnd || manualDates.length === 0) {
      if (dateMode === 'manual') setDatePreview(manualDates.length === 0 ? null : datePreview);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const results = await Promise.all(
          manualDates.map(async (date) => {
            try {
              const res = await roomsApi.availability(selectedRoomId, date, debouncedStart, debouncedEnd);
              return { date, available: res.data.data.available, reason: res.data.data.available ? null : ('conflict' as const) };
            } catch {
              return { date, available: false, reason: 'conflict' as const };
            }
          })
        );
        if (!cancelled) setDatePreview(results);
      } catch {
        if (!cancelled) setDatePreview(null);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateMode, watchedBookingType, selectedRoomId, manualDates, debouncedStart, debouncedEnd]);

  // Mode manual tak punya pilihan pola/durasi di UI — isi nilai teknis default
  // supaya lolos validasi schema (backend cuma pakai field ini untuk label, `dates` yang authoritative).
  useEffect(() => {
    if (dateMode === 'manual' && watchedBookingType === 'rutin') {
      setValue('pattern', 'weekly');
      setValue('durationMonths', 1);
    }
  }, [dateMode, watchedBookingType, setValue]);

  const hasUnresolvedRecurringConflicts = !!datePreview?.some((e) => !e.available && !e.replacementDate);
  const resolvedRecurringDates = useMemo(
    () => datePreview?.map((e) => e.replacementDate ?? e.date) ?? [],
    [datePreview]
  );

  async function handlePickReplacement(originalDate: string, newDate: Date | undefined) {
    if (!newDate || !selectedRoomId) return;
    const newDateStr = format(newDate, 'yyyy-MM-dd');

    setDatePreview((prev) =>
      prev?.map((e) => (e.date === originalDate ? { ...e, replacementAttempt: newDateStr, replacementChecking: true, replacementError: undefined } : e)) ?? prev
    );

    try {
      const res = await roomsApi.availability(selectedRoomId, newDateStr, debouncedStart, debouncedEnd);
      setDatePreview((prev) =>
        prev?.map((e) => {
          if (e.date !== originalDate) return e;
          if (res.data.data.available) {
            return { ...e, replacementDate: newDateStr, replacementChecking: false, replacementError: undefined };
          }
          return { ...e, replacementChecking: false, replacementError: 'Tanggal ini juga tidak tersedia, coba tanggal lain.' };
        }) ?? prev
      );
    } catch {
      setDatePreview((prev) =>
        prev?.map((e) => (e.date === originalDate ? { ...e, replacementChecking: false, replacementError: 'Gagal memeriksa ketersediaan.' } : e)) ?? prev
      );
    }
  }

  const onSubmit = async (data: BookingForm) => {
    if (!selectedRoomId) return;

    if (editId) {
      await updateBooking.mutateAsync({
        id: editId,
        data: {
          room_id: selectedRoomId,
          title: data.title,
          description: data.description || undefined,
          booking_date: format(data.bookingDate, 'yyyy-MM-dd'),
          start_time: data.startTime,
          end_time: data.endTime,
          notes: data.notes || undefined,
          purpose_type: data.purposeType,
        },
      });
      router.push(`/booking/${editId}`);
      return;
    }

    if (data.bookingType === 'rutin') {
      if (hasUnresolvedRecurringConflicts || resolvedRecurringDates.length === 0) return;

      const res = await createRecurringBooking.mutateAsync({
        room_id: selectedRoomId,
        title: data.title,
        description: data.description || undefined,
        dates: resolvedRecurringDates,
        start_time: data.startTime,
        end_time: data.endTime,
        purpose_type: data.purposeType || undefined,
        expected_attendees: attendeesNum || undefined,
        notes: data.notes || undefined,
        pattern: data.pattern!,
      });
      setRecurringResult({
        bookingId: res.data.data.booking.id,
        occurrenceCount: res.data.data.booking.recurring_dates?.length ?? 0,
        skipped_count: res.data.data.skipped_count,
        skipped: res.data.data.skipped,
      });
      return;
    }

    await createBooking.mutateAsync({
      room_id: selectedRoomId,
      title: data.title,
      description: data.description || undefined,
      booking_date: format(data.bookingDate, 'yyyy-MM-dd'),
      start_time: data.startTime,
      end_time: data.endTime,
      purpose_type: data.purposeType || undefined,
      expected_attendees: attendeesNum || undefined,
      notes: data.notes || undefined,
    });
    router.push('/my-bookings');
  };

  const handleNext = async () => {
    if (step === 1) {
      const fields: (keyof BookingForm)[] = ['title', 'bookingDate', 'bookingType', 'purposeType'];
      if (watchedBookingType === 'rutin') fields.push('pattern', 'durationMonths');
      if (await trigger(fields)) setStep(2);
      return;
    }
    if (step === 2) {
      const valid = await trigger('expectedAttendees');
      if (valid && selectedRoomId) setStep(3);
      else if (!selectedRoomId) toast.error('Pilih ruangan terlebih dahulu.');
      return;
    }
    if (step === 3) {
      const valid = await trigger(['startTime', 'endTime']);
      if (!valid || isAvailable === false || checkingAvailability) {
        if (isAvailable === false) toast.error('Pilih waktu lain karena ruangan tidak tersedia.');
        return;
      }
      setStep(4);
    }
  };

  if (editId && loadingEditBooking) {
    return <Spinner size="lg" center label="Memuat data booking..." />;
  }

  if (recurringResult) {
    return (
      <div className="space-y-6">
        <PageHeader context="Pengajuan selesai" title="Booking rutin berhasil diajukan" description="Periksa ringkasan jadwal yang berhasil dibuat dan tanggal yang perlu ditindaklanjuti." />
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
              <span>
                1 pengajuan booking rutin berhasil dibuat dengan{' '}
                <strong>{recurringResult.occurrenceCount}</strong> tanggal, menunggu persetujuan sekaligus untuk seluruh jadwal.
              </span>
            </div>

            {recurringResult.skipped_count > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <XCircle className="w-4 h-4 shrink-0" />
                  {recurringResult.skipped_count} tanggal dilewati (tidak ikut diajukan):
                </div>
                <ul className="text-sm text-muted-foreground space-y-1 pl-6 list-disc">
                  {recurringResult.skipped.map((s) => (
                    <li key={s.date}>
                      {format(new Date(s.date + 'T00:00:00'), 'd MMMM yyyy', { locale: idLocale })} —{' '}
                      {s.reason === 'conflict' ? 'Bertabrakan dengan booking lain' : 'Jadwal perbaikan ruangan'}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button onClick={() => router.push(`/booking/${recurringResult.bookingId}`)}>Lihat Detail Booking</Button>
              <Button variant="outline" onClick={() => router.push('/my-bookings')}>Lihat Booking Saya</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href={editId ? `/booking/${editId}` : '/booking/calendar'} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> {editId ? 'Kembali ke Detail Booking' : 'Kembali ke Kalender'}
      </Link>

      <PageHeader
        context={editId ? 'Perbaikan pengajuan' : 'Peminjaman ruangan'}
        title={editId ? 'Edit booking' : 'Ajukan booking ruangan'}
        description={editId ? 'Perbarui data yang diminta lalu kirim kembali pengajuan.' : 'Lengkapi kebutuhan kegiatan, pilih ruangan, atur jadwal, lalu periksa sebelum mengajukan.'}
      />

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {['Detail Kegiatan', 'Pilih Ruangan', 'Atur Jadwal', 'Periksa & Ajukan'].map((label, index) => {
          const number = index + 1;
          return (
            <div key={label} className={cn('rounded-lg border px-1.5 py-2 text-center text-[10px] leading-tight sm:px-2 sm:text-xs', number === step ? 'border-primary bg-primary text-primary-foreground' : number < step ? 'border-primary/30 bg-primary/5 text-primary' : 'text-muted-foreground')}>
              <span className="block font-semibold">{number}</span>
              <span className="mt-0.5 block">{label}</span>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* 1. Detail kegiatan */}
        {step === 1 && <Card>
          <CardHeader>
            <CardTitle>Detail Kegiatan</CardTitle>
            <CardDescription>Peminjam, tanggal, dan deskripsi kegiatan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Input id="title" label="Peminjam *" placeholder="Contoh: Lingkungan St. Yohanes" {...register('title')} />
              {errors.title && <p className="text-destructive text-xs mt-1">{errors.title.message}</p>}
            </div>

            <Textarea id="description" label="Deskripsi" placeholder="Deskripsi kegiatan..." rows={3} {...register('description')} />

            <div>
              <label htmlFor="purposeType" className="mb-1.5 block text-sm font-medium">Jenis Kegiatan *</label>
              <select id="purposeType" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...register('purposeType', { onChange: () => setSelectedRoomId(null) })}>
                <option value="">Pilih jenis kegiatan</option>
                {(['latihan_koor', 'latihan_lektor_pemazmur', 'misdinar', 'gladi_perkawinan', 'acara_lainnya'] as const).map((value) => (
                  <option key={value} value={value}>{PURPOSE_LABELS[value]}</option>
                ))}
              </select>
              {watchedPurpose === 'latihan_koor' && (
                <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
                  <p className="font-medium text-foreground">Ketentuan Latihan Koor</p>
                  <p className="mt-1 text-muted-foreground">Pilih Panti Koor Gereja, Lobby Aristoteles, atau Ruang St. Cecilia (501) sesuai kapasitas dan ketersediaan.</p>
                  <p className="mt-1 text-muted-foreground">Di Panti Koor Gereja: tidak menggunakan AC, lampu hanya di area panti koor, dan matikan kembali sesudah latihan.</p>
                </div>
              )}
              {watchedPurpose === 'latihan_lektor_pemazmur' && (
                <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
                  <p className="font-medium text-foreground">Ketentuan Latihan Lektor & Pemazmur</p>
                  <p className="mt-1 text-muted-foreground">Lokasi latihan: Area Altar Gereja. Pilih waktu setelah misa harian atau misa Minggu selesai; sekretariat akan memeriksa kesesuaian jadwal.</p>
                  <p className="mt-1 text-muted-foreground">Tidak menggunakan AC. Lampu dan mikrofon hanya di sekitar altar.</p>
                </div>
              )}
            </div>

            {!editId && (
              <div>
                <label className="text-sm font-medium leading-none mb-1.5 block">Tipe Booking</label>
                <Controller
                  name="bookingType"
                  control={control}
                  render={({ field }) => (
                    <SegmentedControl options={BOOKING_TYPE_OPTIONS} value={field.value} onChange={field.onChange} />
                  )}
                />
              </div>
            )}

            <div className="rounded-lg border bg-muted/40 p-3 flex items-center justify-between gap-3">
              <div className="text-sm">
                <span className="text-muted-foreground">{watchedBookingType === 'rutin' ? 'Tanggal Pertama' : 'Tanggal'}: </span>
                <span className="font-medium text-foreground">
                  {watchedDate ? format(watchedDate, 'EEEE, d MMMM yyyy', { locale: idLocale }) : '-'}
                </span>
              </div>
              <Link href="/booking/calendar" className="text-xs text-primary hover:underline shrink-0">
                Ganti tanggal
              </Link>
            </div>
            {errors.bookingDate && <p className="text-destructive text-xs mt-1">{errors.bookingDate.message}</p>}

            {watchedBookingType === 'rutin' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 rounded-lg border border-dashed p-4">
                <div className="lg:col-span-2">
                  <label className="text-sm font-medium leading-none mb-1.5 block">Cara Menentukan Tanggal *</label>
                  <SegmentedControl
                    options={[
                      { value: 'auto', label: 'Otomatis (pola)' },
                      { value: 'manual', label: 'Pilih Manual' },
                    ]}
                    value={dateMode}
                    onChange={(v) => setDateMode(v as 'auto' | 'manual')}
                  />
                </div>

                {dateMode === 'auto' ? (
                  <>
                    <div>
                      <label className="text-sm font-medium leading-none mb-1.5 block">Pola Pengulangan *</label>
                      <Controller
                        name="pattern"
                        control={control}
                        render={({ field }) => (
                          <SegmentedControl options={PATTERN_OPTIONS} value={field.value ?? ''} onChange={field.onChange} />
                        )}
                      />
                      {errors.pattern && <p className="text-destructive text-xs mt-1">{errors.pattern.message}</p>}
                    </div>
                    <div>
                      <Controller
                        name="durationMonths"
                        control={control}
                        render={({ field }) => (
                          <div>
                            <label className="text-sm font-medium leading-none mb-1.5 block">Durasi *</label>
                            <div className="grid grid-cols-3 gap-1.5">
                              {RECURRING_DURATION_OPTIONS.map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() => field.onChange(m)}
                                  className={cn(
                                    'rounded-lg border px-2 py-2 text-xs font-medium transition-colors sm:text-sm',
                                    field.value === m ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-background hover:bg-accent'
                                  )}
                                >
                                  {m} Bulan
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      />
                      {errors.durationMonths && <p className="text-destructive text-xs mt-1">{errors.durationMonths.message}</p>}
                    </div>
                  </>
                ) : (
                  <div className="lg:col-span-2 space-y-2">
                    <label className="text-sm font-medium leading-none block">Daftar Tanggal *</label>
                    {manualDates.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {manualDates.map((d) => (
                          <span key={d} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-muted/40 text-xs">
                            {format(new Date(d + 'T00:00:00'), 'd MMM yyyy', { locale: idLocale })}
                            <button
                              type="button"
                              onClick={() => setManualDates((prev) => prev.filter((x) => x !== d))}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              &times;
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    {manualDatePicker ? (
                      <DatePicker
                        value={undefined}
                        onChange={(d) => {
                          if (d) {
                            const ds = format(d, 'yyyy-MM-dd');
                            setManualDates((prev) => (prev.includes(ds) ? prev : [...prev, ds].sort()));
                          }
                          setManualDatePicker(false);
                        }}
                        fromDate={watchedDate ?? minDate}
                        toDate={watchedDate ? endOfMonth(new Date(watchedDate.getFullYear(), 11, 31)) : undefined}
                        placeholder="Pilih tanggal"
                      />
                    ) : (
                      <Button type="button" size="sm" variant="outline" onClick={() => setManualDatePicker(true)}>
                        + Tambah Tanggal
                      </Button>
                    )}
                    <p className="text-xs text-muted-foreground">Tanggal harus dalam tahun yang sama dengan tanggal pertama dan minimal H+7.</p>
                  </div>
                )}

                {plannedDates.length > 0 && !datePreview && (
                  <div className="lg:col-span-2 space-y-2 rounded-lg border border-primary/20 bg-primary/[0.03] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-foreground flex items-center gap-1.5">
                        <Repeat className="w-3.5 h-3.5 text-primary" /> Tanggal yang direncanakan
                      </p>
                      <span className="text-xs text-muted-foreground">{plannedDates.length} tanggal</span>
                    </div>
                    <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                      {plannedDates.map((date) => (
                        <Badge key={date} variant="secondary" className="text-xs">
                          {format(new Date(date + 'T00:00:00'), 'd MMM yyyy', { locale: idLocale })}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground">Ketersediaan setiap tanggal akan diperiksa setelah ruangan dipilih.</p>
                  </div>
                )}

                {previewRecurring.isPending && dateMode === 'auto' && (
                  <p className="lg:col-span-2 text-xs text-muted-foreground flex items-center gap-1.5">
                    <Spinner size="sm" /> Memeriksa ketersediaan tiap tanggal...
                  </p>
                )}

                {datePreview && datePreview.length > 0 && (
                  <div className="lg:col-span-2 space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5" /> {datePreview.length} tanggal akan diajukan
                      {hasUnresolvedRecurringConflicts && ' — selesaikan tanggal yang bentrok dulu sebelum mengajukan:'}
                    </p>
                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {datePreview.map((entry) => {
                        const original = new Date(entry.date + 'T00:00:00');
                        const resolved = !!entry.replacementDate;
                        const blocked = !entry.available && !resolved;

                        return (
                          <div
                            key={entry.date}
                            className={cn(
                              'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-md border px-2.5 py-1.5 text-xs',
                              blocked ? 'border-red-200 bg-red-50' : 'border-border'
                            )}
                          >
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={cn(blocked && 'line-through text-muted-foreground')}>
                                {format(original, 'd MMM yyyy', { locale: idLocale })}
                              </span>
                              {resolved && (
                                <>
                                  <span className="text-muted-foreground">&rarr;</span>
                                  <span className="font-medium text-green-700">
                                    {format(new Date(entry.replacementDate + 'T00:00:00'), 'd MMM yyyy', { locale: idLocale })}
                                  </span>
                                </>
                              )}
                              {blocked && (
                                <span className="text-red-700">
                                  {entry.reason === 'conflict' ? 'Bertabrakan' : 'Jadwal perbaikan'}
                                </span>
                              )}
                            </div>

                            {blocked ? (
                              activeReplacementFor === entry.date ? (
                                <div className="flex flex-col items-stretch sm:items-end gap-1">
                                  <div className="flex items-center gap-1.5">
                                    <div className="flex-1 sm:flex-none sm:w-auto">
                                      <DatePicker
                                        value={entry.replacementAttempt ? new Date(entry.replacementAttempt + 'T00:00:00') : undefined}
                                        onChange={(d) => handlePickReplacement(entry.date, d)}
                                        fromDate={startOfMonth(original) < minDate ? minDate : startOfMonth(original)}
                                        toDate={endOfMonth(original)}
                                        placeholder="Klik untuk pilih tanggal"
                                      />
                                    </div>
                                    {entry.replacementChecking && <Spinner size="sm" />}
                                  </div>
                                  {entry.replacementError && (
                                    <p className="text-destructive text-[11px]">{entry.replacementError}</p>
                                  )}
                                </div>
                              ) : (
                                <Button type="button" size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => setActiveReplacementFor(entry.date)}>
                                  Pilih tanggal lain
                                </Button>
                              )
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>}

        {/* 2. Jumlah peserta → rekomendasi ruangan */}
        {step === 2 && <Card>
          <CardHeader>
            <CardTitle>Ruangan</CardTitle>
            <CardDescription>Masukkan jumlah peserta untuk melihat rekomendasi ruangan yang sesuai</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              id="expected_attendees"
              label="Perkiraan Jumlah Peserta *"
              type="number"
              min="1"
              placeholder="Jumlah peserta"
              {...register('expectedAttendees')}
            />

            {attendeesNum > 0 && dateStr ? (
              <>
              {watchedPurpose === 'latihan_koor' && <p className="text-sm text-muted-foreground">Pilihan Latihan Koor: Panti Koor Gereja, Lobby Aristoteles, atau Ruang St. Cecilia (501).</p>}
              {watchedPurpose === 'latihan_lektor_pemazmur' && <p className="text-sm text-muted-foreground">Latihan Lektor & Pemazmur menggunakan Area Altar Gereja setelah misa selesai.</p>}
              <RoomRecommendationList
                items={recommendations ?? []}
                attendees={attendeesNum}
                selectedRoomId={selectedRoomId}
                onSelect={setSelectedRoomId}
                loading={loadingRecommendations}
              />
              </>
            ) : (
              <div className="text-center py-8 text-sm text-muted-foreground border border-dashed rounded-lg">
                Isi jumlah peserta terlebih dahulu untuk melihat rekomendasi ruangan.
              </div>
            )}
          </CardContent>
        </Card>}

        {/* 3. Jam & ketersediaan (muncul setelah ruangan dipilih) */}
        {step === 3 && selectedRoomId && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Waktu Peminjaman</CardTitle>
                  <CardDescription>Jam terpesan ditandai merah, slot hijau masih tersedia (06:00–22:00)</CardDescription>
                </div>
                {selectedRoom && (
                  <Badge variant="secondary" className="gap-1 shrink-0">
                    <Users className="w-3 h-3" /> {getRoomDisplayName(selectedRoom)} · {selectedRoom.capacity} org
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">Pilih rentang dari awal persiapan sampai selesai beres-beres. Seluruh rentang tersebut akan dipesan dan dipakai untuk mengecek bentrok.</p>
              <Controller
                name="startTime"
                control={control}
                render={({ field: startField }) => (
                  <Controller
                    name="endTime"
                    control={control}
                    render={({ field: endField }) => (
                      <TimeSlotPicker
                        label="Waktu Peminjaman *"
                        start={startField.value}
                        end={endField.value}
                        onChange={(s, e) => { startField.onChange(s); endField.onChange(e); }}
                        roomId={selectedRoomId ?? undefined}
                        date={dateStr}
                        error={errors.startTime?.message ?? errors.endTime?.message}
                      />
                    )}
                  />
                )}
              />

              {watchedEnd > '17:30' && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Jika peminjaman melewati pukul 17.30, kunci ruangan diambil di pos sekuriti.</p>}

              {overCapacity && (
                <div className="p-3 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200">
                  Jumlah peserta ({attendeesNum}) melebihi kapasitas ruangan ({selectedRoom?.capacity} orang). Pilih ruangan lain.
                </div>
              )}

              {isAvailable !== null && !checkingAvailability && (
                <div className={`p-3 rounded-lg text-sm ${isAvailable ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  {isAvailable ? 'Ruangan tersedia pada waktu tersebut' : 'Ruangan tidak tersedia pada waktu tersebut'}
                </div>
              )}
              {checkingAvailability && (
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Spinner size="sm" /> Memeriksa ketersediaan...
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {step === 4 && selectedRoomId && (
          <Card>
            <CardHeader>
              <CardTitle>Periksa & Ajukan</CardTitle>
              <CardDescription>Pastikan semua data sudah benar sebelum dikirim.</CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="grid gap-2 rounded-lg border bg-muted/30 p-3 text-sm sm:grid-cols-2">
                <div><span className="text-muted-foreground">Peminjam: </span><span className="font-medium">{watch('title') || '-'}</span></div>
                <div><span className="text-muted-foreground">Jenis: </span><span className="font-medium">{watchedBookingType === 'rutin' ? 'Rutin' : 'Tidak rutin'}</span></div>
                <div><span className="text-muted-foreground">Kegiatan: </span><span className="font-medium">{PURPOSE_LABELS[watchedPurpose] || '-'}</span></div>
                <div><span className="text-muted-foreground">Ruangan: </span><span className="font-medium">{selectedRoom ? `${getRoomDisplayName(selectedRoom)} · ${selectedRoom.capacity} orang` : '-'}</span></div>
                <div><span className="text-muted-foreground">Tanggal: </span><span className="font-medium">{watchedDate ? format(watchedDate, 'd MMMM yyyy', { locale: idLocale }) : '-'}</span></div>
                <div><span className="text-muted-foreground">Waktu: </span><span className="font-medium">{watchedStart} – {watchedEnd}</span></div>
                <div><span className="text-muted-foreground">Peserta: </span><span className="font-medium">{attendeesNum || '-'} orang</span></div>
              </div>
              {watchedEnd > '17:30' && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Kunci ruangan diambil di pos sekuriti karena peminjaman melewati pukul 17.30.</p>}
              <div className="text-sm text-muted-foreground max-h-40 overflow-y-auto whitespace-pre-line border rounded-lg p-3 bg-muted/30">
                {TATA_TERTIB_TEXT}
              </div>
              <Checkbox
                id="consent-booking"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                label="Saya sudah membaca dan menyetujui Tata Tertib & Ketentuan Booking Ruangan."
              />
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between gap-3">
          {step === 1 ? (
            <Button type="button" variant="outline" onClick={() => router.push(editId ? `/booking/${editId}` : '/booking/calendar')}>Batal</Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => setStep((current) => current - 1)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Sebelumnya
            </Button>
          )}
          {step < 4 ? (
            <Button type="button" onClick={() => void handleNext()}>
              Selanjutnya <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              loading={editId ? updateBooking.isPending : watchedBookingType === 'rutin' ? createRecurringBooking.isPending : createBooking.isPending}
              disabled={
                !selectedRoomId || overCapacity || !consentChecked ||
                (watchedBookingType === 'rutin'
                  ? !editId && (previewRecurring.isPending || !datePreview || datePreview.length === 0 || hasUnresolvedRecurringConflicts)
                  : isAvailable === false || checkingAvailability)
              }
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              {editId ? 'Simpan Perubahan' : watchedBookingType === 'rutin' ? 'Ajukan Jadwal Rutin' : 'Ajukan Booking'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
