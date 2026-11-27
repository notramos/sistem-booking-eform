'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import {
  useCongregationService,
  useApproveCongregationService,
  useRejectCongregationService,
} from '@/hooks/useCongregationServices';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { StatusStepper, type StepperStep } from '@/components/detail/StatusStepper';
import { ActivityTimeline, type TimelineItem } from '@/components/detail/ActivityTimeline';
import { DetailFields, type DetailGroup } from '@/components/detail/DetailFields';
import { ApprovalChecklist } from '@/components/approvals/ApprovalChecklist';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { cn, formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import { SERVICE_TYPE_MAP, getServiceFieldLabel, getServiceDisplayLabel } from '@/lib/service-types';
import { formatWibDateTime } from '@/lib/misa-deadline';
import {
  ArrowLeft, FileText, CheckCircle2, XCircle, Clock, User as UserIcon, CalendarDays,
} from 'lucide-react';

const INTENSI_SUMMARY_KEYS = new Set([
  'tanggal_misa', 'jadwal_misa', 'stipendium_amount', 'stipendium_terbilang',
  'ucapan_syukur', 'doa_arwah', 'permohonan_lainnya',
]);

/** Tanggal ditampilkan panjang ("5 April 2026"), sisanya apa adanya. Nilai yang
 *  ternyata bukan tanggal valid tetap ditampilkan mentah, bukan "Invalid Date". */
function formatValue(raw: unknown, type?: string): string | null {
  if (raw == null || raw === '') return null;
  const text = String(raw);
  if (type === 'date') {
    const dateOnly = text.match(/^\d{4}-\d{2}-\d{2}(?=$|T|\s)/)?.[0];
    const date = new Date(dateOnly ? `${dateOnly}T00:00:00` : text);
    if (!Number.isNaN(date.getTime())) return formatDate(date, 'long');
  }
  return text;
}

function formatRupiah(raw: unknown) {
  const amount = Number(String(raw ?? '').replace(/[^0-9]/g, ''));
  return Number.isFinite(amount) && amount > 0
    ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
    : '-';
}

function serviceSteps(status: string): StepperStep[] {
  if (status === 'rejected') {
    return [
      { label: 'Diajukan', state: 'done' },
      { label: 'Ditinjau', state: 'done' },
      { label: 'Ditolak', state: 'rejected' },
    ];
  }
  return [
    { label: 'Diajukan', state: 'done' },
    { label: 'Ditinjau', state: status === 'pending' ? 'current' : 'done' },
    { label: 'Disetujui', state: status === 'approved' ? 'done' : 'todo' },
  ];
}

export default function LayananUmatDetailPage() {
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const { hasAnyRole } = useAuth();
  const isStaff = hasAnyRole(['sekretariat', 'p2', 'pastor', 'it_admin']);
  const { data: service, isLoading, isError } = useCongregationService(id);
  const approveMutation = useApproveCongregationService();
  const rejectMutation = useRejectCongregationService();

  const [showApprove, setShowApprove] = useState(false);
  const [approveNotes, setApproveNotes] = useState('');
  const [finalDate, setFinalDate] = useState('');
  const [finalTime, setFinalTime] = useState('');
  const [finalPlace, setFinalPlace] = useState('');
  const [priestType, setPriestType] = useState('');
  const [priest, setPriest] = useState('');
  const [endTime, setEndTime] = useState('');
  const [calendarRetrying, setCalendarRetrying] = useState(false);
  const [calendarError, setCalendarError] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [approvalChecks, setApprovalChecks] = useState([false, false, false]);

  if (isLoading) {
    return <Spinner size="lg" center label="Memuat detail permohonan..." />;
  }

  if (isError || !service) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <FileText className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Permohonan tidak ditemukan</h2>
        <p className="text-sm text-muted-foreground">
          Permohonan yang Anda cari tidak ada atau sudah dihapus.
        </p>
        <Link href="/layanan-umat" className={buttonVariants({ variant: 'outline' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Pelayanan Umat
        </Link>
      </div>
    );
  }

  const typeConfig = SERVICE_TYPE_MAP[service.service_type];
  const needsSchedule = ['permohonan_misa', 'konsultasi_romo', 'sakramen_minyak_suci'].includes(service.service_type);
  const hasActions = isStaff && service.status === 'pending' && service.service_type !== 'intensi_misa';
  const isScheduledPriestService = ['permohonan_misa', 'konsultasi_romo'].includes(service.service_type);
  const canApproveAfterChecklist = approvalChecks.every(Boolean);
  const completedChecks = approvalChecks.filter(Boolean).length;

  // Dipakai dua kali: card sidebar (desktop) dan action bar melayang (mobile).
  const actionButtons = (
    <div className="space-y-3">
      <div className="rounded-md border bg-muted/40 px-3 py-2.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="font-semibold text-foreground">Pemeriksaan</span>
          <span className="font-medium text-foreground" aria-live="polite">{completedChecks} dari {approvalChecks.length} selesai</span>
        </div>
        {!canApproveAfterChecklist && (
          <p className="mt-1 text-muted-foreground">
            Lengkapi <a href="#checklist-persetujuan" className="font-medium text-primary underline underline-offset-2">checklist pemeriksaan</a> untuk menyetujui.
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button className="min-h-11 w-full gap-2" onClick={() => {
          const fields = service.dynamic_fields ?? {};
          setFinalDate(String(fields.tanggal_misa_diminta ?? fields.tanggal_diminta ?? ''));
          setFinalTime(String(fields.jam_misa_diminta ?? ''));
          setFinalPlace(service.service_type === 'konsultasi_romo' ? 'Pastoral' : [fields.tempat_misa, fields.alamat_misa].filter(Boolean).join(', '));
          setShowApprove(true);
        }} disabled={!canApproveAfterChecklist}>
          <CheckCircle2 className="h-4 w-4" aria-hidden /> Setujui
        </Button>
        <Button variant="outline" className="min-h-11 w-full gap-2 border-destructive/25 text-destructive hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive" onClick={() => setShowReject(true)}>
          <XCircle className="h-4 w-4" aria-hidden /> Tolak
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {needsSchedule ? 'Jadwal dan tempat pelayanan akan diisi saat persetujuan.' : 'Periksa detail permohonan sebelum mengambil keputusan.'}
      </p>
    </div>
  );

  const retryCalendar = async () => {
    setCalendarRetrying(true);
    setCalendarError('');
    try {
      await apiClient.post(`/congregation-services/${service.id}/calendar-retry`);
      await queryClient.invalidateQueries({ queryKey: ['congregation-services', service.id] });
    } catch {
      setCalendarError('Kalender belum dapat disinkronkan. Periksa koneksi Google Calendar dan coba lagi.');
    } finally {
      setCalendarRetrying(false);
    }
  };

  // Nama field di config sebagian sudah mengandung prefix `dynamic_fields.`,
  // sedangkan yang tersimpan di `service.dynamic_fields` selalu key polos
  // (form melepas prefix-nya saat submit) — samakan dulu sebelum dicocokkan,
  // kalau tidak sebagian besar detail permohonan tidak akan pernah tampil.
  const record = service as unknown as Record<string, unknown>;
  const shownKeys = new Set<string>();

  const configGroups: DetailGroup[] = typeConfig
    ? typeConfig.steps.flatMap((step) =>
        step.sections.map((section) => ({
          title: section.title,
          fields: section.fields.map((f) => {
            const key = f.name.replace(/^dynamic_fields\./, '');
            shownKeys.add(key);
            const raw = f.dynamicField ? service.dynamic_fields?.[key] : record[key];
            const shownInIntensiSummary = service.service_type === 'intensi_misa' && INTENSI_SUMMARY_KEYS.has(key);
            const optionLabel = f.options?.find((option) => option.value === raw)?.label;
            return { label: f.label, value: shownInIntensiSummary ? null : formatValue(optionLabel ?? raw, f.type) };
          }),
        }))
      )
    : [];

  // Jaring pengaman supaya benar-benar tidak ada yang tersembunyi: data terisi
  // yang tidak tercakup config (mis. permohonan lama atau config yang berubah).
  const INTERNAL_KEYS = new Set([
    'id', 'user_id', 'service_type', 'status', 'notes', 'dynamic_fields', 'user', 'created_at', 'updated_at', 'received_at',
  ]);
  const leftovers = [
    ...Object.entries(record).filter(
      ([k, v]) => !INTERNAL_KEYS.has(k) && !shownKeys.has(k) && v != null && v !== '' && typeof v !== 'object'
    ),
    ...Object.entries(service.dynamic_fields ?? {}).filter(
      ([k, v]) => !shownKeys.has(k) && v != null && v !== ''
    ),
  ].map(([k, v]) => ({
    label: k === 'service_date' ? 'Tanggal Pelayanan' : getServiceFieldLabel(service.service_type, k),
    value: formatValue(v, k === 'service_date' ? 'date' : undefined),
  }));

  const detailGroups: DetailGroup[] = leftovers.length > 0
    ? [...configGroups, { title: 'Informasi Lain', fields: leftovers }]
    : configGroups;
  if (service.service_type === 'intensi_misa') {
    detailGroups.push({ title: 'Waktu Pengajuan', fields: [
      { label: 'Pengajuan / pencatatan', value: formatWibDateTime(service.created_at) },
      { label: 'Diterima Sekretariat', value: service.received_at ? formatWibDateTime(service.received_at) : 'Belum tercatat terpisah' },
    ] });
  }

  const misaFields = service.dynamic_fields ?? {};
  const isIntensiMisa = service.service_type === 'intensi_misa';
  const misaIntentions = [
    { label: 'Ucapan Syukur', value: formatValue(misaFields.ucapan_syukur) },
    { label: 'Doa Arwah', value: formatValue(misaFields.doa_arwah) },
    { label: 'Permohonan Lainnya', value: formatValue(misaFields.permohonan_lainnya) },
  ].filter((item) => item.value);

  const timelineItems: TimelineItem[] = [
    {
      icon: <FileText className="h-4 w-4" />,
      title: 'Permohonan diajukan',
      meta: `${formatDate(service.created_at, 'long')} · ${service.user?.name ?? service.applicant_name}`,
      tone: 'default',
    },
  ];
  if (service.status === 'approved') {
    timelineItems.push({
      icon: <CheckCircle2 className="h-4 w-4" />,
      title: isIntensiMisa ? 'Intensi Misa tercatat' : 'Permohonan disetujui',
      description: service.notes,
      tone: 'success',
    });
  }
  if (service.status === 'rejected') {
    timelineItems.push({
      icon: <XCircle className="h-4 w-4" />,
      title: 'Permohonan ditolak',
      description: service.notes,
      tone: 'danger',
    });
  }

  const handleApprove = async () => {
    await approveMutation.mutateAsync({ id: service.id, notes: approveNotes || undefined,
      ...(needsSchedule ? { service_date: finalDate, service_time: finalTime, service_place: finalPlace } : {}),
      ...(isScheduledPriestService ? { priest_type: priestType, priest, service_end_time: priestType === 'parish' ? endTime : undefined } : {}) });
    setShowApprove(false);
    setApproveNotes('');
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return;
    await rejectMutation.mutateAsync({ id: service.id, reason: rejectReason });
    setShowReject(false);
    setRejectReason('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/layanan-umat"
          className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Pelayanan Umat
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground break-words">
              {getServiceDisplayLabel(service.service_type, service.dynamic_fields)}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1"><UserIcon className="h-3.5 w-3.5 shrink-0" />{service.applicant_name}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 shrink-0" />Diajukan {formatDate(service.created_at, 'long')}</span>
              {isStaff && service.user?.name && service.user.name !== service.applicant_name && (
                <span className="text-muted-foreground/70">oleh {service.user.name}</span>
              )}
            </div>
          </div>
          <Badge className={`${getStatusColor(service.status)} shrink-0 px-2.5 py-1 text-xs sm:px-3 sm:text-sm`}>
            {isIntensiMisa && service.status === 'approved' ? 'Tercatat' : getStatusLabel(service.status)}
          </Badge>
        </div>
      </div>

      {isIntensiMisa && (
        <Card className="overflow-hidden border-[#DDEBE1] bg-[#F7FAF7]">
          <div className="h-1 bg-[#5E8C72]" />
          <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <CalendarDays className="h-5 w-5 shrink-0 text-[#5E8C72]" /> Ringkasan Intensi Misa
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 p-4 pt-0 sm:grid-cols-4 sm:p-6 sm:pt-0">
            <div className="rounded-lg bg-background p-3">
              <p className="text-xs text-muted-foreground">Tanggal Misa</p>
              <p className="mt-1 text-sm font-semibold">{formatValue(misaFields.tanggal_misa, 'date') ?? '-'}</p>
            </div>
            <div className="rounded-lg bg-background p-3">
              <p className="text-xs text-muted-foreground">Jadwal Misa</p>
              <p className="mt-1 text-sm font-semibold">{String(misaFields.jadwal_misa ?? '-')}</p>
            </div>
            <div className="rounded-lg bg-background p-3">
              <p className="text-xs text-muted-foreground">Pemohon</p>
              <p className="mt-1 break-words text-sm font-semibold">{service.applicant_name}</p>
            </div>
            <div className="rounded-lg bg-background p-3">
              <p className="text-xs text-muted-foreground">Sumbangan Intensi</p>
              <p className="mt-1 text-sm font-semibold">{formatRupiah(misaFields.stipendium_amount)}</p>
              {misaFields.stipendium_terbilang ? <p className="mt-0.5 text-xs text-muted-foreground">{String(misaFields.stipendium_terbilang)}</p> : null}
              <a href="/img/qris-intensi-misa.jpeg" target="_blank" rel="noreferrer" className="mt-2 inline-flex text-xs font-medium text-[#526158] hover:underline">Lihat QRIS</a>
            </div>
          </CardContent>
        </Card>
      )}

      {isIntensiMisa && misaIntentions.length > 0 && (
        <Card>
          <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <FileText className="h-5 w-5 shrink-0 text-[#5E8C72]" /> Isi Intensi
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 p-4 pt-0 sm:grid-cols-3 sm:p-6 sm:pt-0">
            {misaIntentions.map((item) => (
              <div key={item.label} className="rounded-lg border-l-4 border-l-[#D5B36A] bg-muted/25 p-3">
                <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground">{item.value}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Status stepper */}
      {isStaff && isScheduledPriestService && service.dynamic_fields?.priest_type === 'parish' && service.status === 'approved' && (
        <div className="rounded-lg border p-4 text-sm">
          <p className="font-medium">Google Calendar</p>
          <p className="mt-1 text-muted-foreground">{service.dynamic_fields?.calendar_status === 'synced' ? 'Jadwal sudah dikirim ke Google Calendar.' : 'Jadwal belum tersinkron ke Google Calendar.'}</p>
          {service.dynamic_fields?.calendar_status !== 'synced' && <Button className="mt-3" variant="outline" onClick={retryCalendar} disabled={calendarRetrying}>{calendarRetrying ? 'Mengirim…' : 'Coba kirim lagi'}</Button>}
          {calendarError && <p className="mt-2 text-destructive" role="alert">{calendarError}</p>}
        </div>
      )}
      {needsSchedule && service.status === 'approved' && service.service_date && (
        <Card><CardHeader><CardTitle className="text-base">Jadwal yang Dikonfirmasi</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
            <div><span className="text-muted-foreground">Tanggal</span><p className="font-medium">{formatValue(service.service_date, 'date')}</p></div>
            <div><span className="text-muted-foreground">Jam</span><p className="font-medium">{String(service.dynamic_fields?.confirmed_time || '-')}</p></div>
            <div><span className="text-muted-foreground">Tempat</span><p className="font-medium">{String(service.dynamic_fields?.confirmed_place || '-')}</p></div>
          </CardContent></Card>
      )}
      <Card>
        <CardContent className="p-4 sm:py-5 sm:px-6">
          {isIntensiMisa ? <p className="text-sm text-muted-foreground">Intensi Misa tercatat tanpa persetujuan.</p> : <StatusStepper steps={serviceSteps(service.status)} />}
        </CardContent>
      </Card>

      {hasActions && (
        <div id="checklist-persetujuan" className="scroll-mt-24">
          <ApprovalChecklist
            items={[
              'Data pemohon sudah diperiksa.',
              'Tanggal dan jadwal pelayanan sudah sesuai.',
              'Isi permohonan sudah dibaca dan cukup jelas.',
            ]}
            checked={approvalChecks}
            onChange={(index, value) => setApprovalChecks((current) => current.map((item, i) => i === index ? value : item))}
          />
        </div>
      )}

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Kolom utama: versi web */}
        <div className={cn('space-y-4 sm:space-y-6', hasActions ? 'lg:col-span-2' : 'lg:col-span-3')}>
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <FileText className="h-5 w-5 text-primary shrink-0" /> Detail Permohonan
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <DetailFields groups={detailGroups} />
            </CardContent>
          </Card>

          {service.status === 'rejected' && service.notes && (
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-2">
                <CardTitle className="text-sm text-red-700">Alasan Penolakan</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                <p className="text-sm text-red-700/90">{service.notes}</p>
              </CardContent>
            </Card>
          )}

          {service.status !== 'rejected' && service.notes && (
            <Card>
              <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-2">
                <CardTitle className="text-sm">Catatan Sekretariat</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                <p className="text-sm text-muted-foreground">{service.notes}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Clock className="h-5 w-5 text-primary shrink-0" /> Riwayat
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <ActivityTimeline items={timelineItems} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar aksi (desktop) — di mobile digantikan action bar melayang di bawah. */}
        {hasActions && (
          <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-base">Keputusan permohonan</CardTitle>
                <p className="text-sm text-muted-foreground">Periksa detail sebelum mengambil keputusan.</p>
              </CardHeader>
              <CardContent className="space-y-3 p-4 pt-0 sm:p-6 sm:pt-0">{actionButtons}</CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Action bar mobile — supaya staf tidak perlu scroll melewati seluruh detail
          & riwayat hanya untuk menyetujui/menolak. */}
      {hasActions && (
        <div className="sticky bottom-0 z-40 max-h-[60dvh] overflow-y-auto border-t bg-background px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.06)] lg:hidden">
          <div className="mx-auto max-w-lg">{actionButtons}</div>
        </div>
      )}

      <Dialog open={showApprove} onOpenChange={(open) => { if (!open) { setShowApprove(false); setApproveNotes(''); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setujui Permohonan</DialogTitle>
            <DialogDescription>Permohonan pelayanan umat ini akan disetujui.</DialogDescription>
          </DialogHeader>
          <div className="py-2">
            {needsSchedule && <div className="mb-4 space-y-3 rounded-lg border bg-muted/20 p-3">
              <p className="text-sm font-semibold">Jadwal final dari sekretariat *</p>
              <p className="text-xs text-muted-foreground">{service.service_type === 'konsultasi_romo' ? `Preferensi umat: ${String(service.dynamic_fields?.waktu_preferensi ?? '-')}. Pilih jam pasti setelah konfirmasi dengan romo.` : 'Tanggal, jam, dan alamat diisi dari permintaan umat. Sesuaikan jika hasil konfirmasi berbeda.'}</p>
              <Input label="Tanggal" type="date" min={new Date().toLocaleDateString('en-CA')} value={finalDate} onChange={(event) => setFinalDate(event.target.value)} />
              <Input label="Jam" type="time" value={finalTime} onChange={(event) => setFinalTime(event.target.value)} />
              <Input label="Tempat" value={finalPlace} onChange={(event) => setFinalPlace(event.target.value)} readOnly={service.service_type === 'konsultasi_romo'} placeholder="Gereja, rumah, atau lokasi lain" />
              {isScheduledPriestService && <div className="space-y-3">
                <label className="block text-sm font-medium" htmlFor="priest-type">Romo yang sudah dikonfirmasi</label>
                <select id="priest-type" className="h-10 w-full rounded-md border bg-background px-3" value={priestType} onChange={(event) => { setPriestType(event.target.value); setPriest(''); }}>
                  <option value="">Pilih jenis romo</option><option value="parish">Romo paroki</option><option value="external">Romo luar paroki</option>
                </select>
                {priestType === 'parish' && <><label className="block text-sm font-medium" htmlFor="priest">Nama romo</label><select id="priest" className="h-10 w-full rounded-md border bg-background px-3" value={priest} onChange={(event) => setPriest(event.target.value)}><option value="">Pilih romo</option><option value="Vano">Romo Vano</option><option value="Daniel">Romo Daniel</option><option value="Heri">Romo Heri</option><option value="Pengujian Sergio">Pengujian — Sergio</option></select><Input label="Jam selesai" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} /></>}
                {priestType === 'external' && <Input label="Nama romo luar paroki" value={priest} onChange={(event) => setPriest(event.target.value)} />}
                <p className="text-xs text-muted-foreground">Pastikan jadwal telah dikonfirmasi dengan romo sebelum menyimpan.</p>
              </div>}
              <p className="text-xs text-muted-foreground">Pemohon akan menerima jadwal ini pada notifikasi persetujuan.</p>
            </div>}
            <Textarea id="service-approve-notes" label="Catatan (opsional)" rows={2} placeholder="Tambahkan catatan..." value={approveNotes} onChange={(e) => setApproveNotes(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setShowApprove(false); setApproveNotes(''); }}>Batal</Button>
            <Button onClick={handleApprove} disabled={!canApproveAfterChecklist || (needsSchedule && (!finalDate || !finalTime || !finalPlace.trim())) || (isScheduledPriestService && (!priestType || !priest.trim() || (priestType === 'parish' && (!endTime || endTime <= finalTime))))} loading={approveMutation.isPending}>
              Ya, Setujui
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showReject} onOpenChange={(open) => { if (!open) { setShowReject(false); setRejectReason(''); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak Permohonan</DialogTitle>
            <DialogDescription>Masukkan alasan penolakan. Pemohon akan mendapat notifikasi.</DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Textarea id="service-reject-reason" label="Alasan Penolakan *" required rows={3} placeholder="Masukkan alasan penolakan..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setShowReject(false); setRejectReason(''); }}>Batal</Button>
            <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim()} loading={rejectMutation.isPending}>
              Tolak Permohonan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
