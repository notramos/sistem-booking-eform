'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCongregationServices } from '@/hooks/useCongregationServices';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Pagination } from '@/components/ui/pagination';
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import { SERVICE_TYPES, getServiceDisplayLabel } from '@/lib/service-types';
import { canRequestService } from '@/lib/service-access';
import { CalendarDays, Heart, User, CalendarPlus, MessagesSquare, ArrowRight, LockKeyhole, FlaskConical } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';

const SERVICE_ICONS = {
  intensi_misa: Heart,
  permohonan_misa: CalendarPlus,
  konsultasi_romo: MessagesSquare,
  sakramen_minyak_suci: FlaskConical,
} as const;

export default function LayananUmatPage() {
  const { hasAnyRole, user } = useAuth();
  const roles = user?.roles?.map((role) => role.name) ?? [];
  const isStaff = hasAnyRole(['sekretariat', 'p2', 'pastor', 'it_admin']);
  const [view, setView] = useState<'services' | 'requests'>('services');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useCongregationServices({ status: statusFilter || undefined, page });
  const services = data?.data ?? [];
  const meta = data?.meta;
  const availableServiceTypes = SERVICE_TYPES.filter((serviceType) => canRequestService(roles, serviceType.value));
  const unavailableServiceTypes = SERVICE_TYPES.filter((serviceType) => !canRequestService(roles, serviceType.value));

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const statuses = [
    { value: '', label: 'Semua' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        context="Pelayanan paroki"
        title={isStaff ? 'Pelayanan umat' : 'Pelayanan untuk Anda'}
        description={isStaff ? 'Kelola permohonan pelayanan umat dan kebutuhan tindak lanjutnya.' : 'Pilih pelayanan yang dibutuhkan atau pantau permohonan yang sudah diajukan.'}
      />

      <SegmentedControl
        options={[
          { value: 'services', label: 'Pilih Layanan' },
          { value: 'requests', label: isStaff ? 'Daftar Permohonan' : 'Permohonan Saya' },
        ]}
        value={view}
        onChange={(value) => setView(value as 'services' | 'requests')}
      />

      {view === 'services' && <section className="space-y-6">
        <div>
          <h2 className="text-base font-semibold text-foreground sm:text-lg">Layanan tersedia</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">Pilih layanan untuk melihat persyaratan dan mengisi permohonan.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {availableServiceTypes.map((serviceType) => {
            const Icon = SERVICE_ICONS[serviceType.value as keyof typeof SERVICE_ICONS] ?? Heart;
            const content = (
              <Card className="h-full border-primary/25 transition-colors hover:border-primary">
                <CardContent className="flex h-full items-center gap-4 p-4 sm:p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-tight text-foreground">{serviceType.label}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">Lihat persyaratan dan ajukan permohonan.</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                </CardContent>
              </Card>
            );
            return <Link key={serviceType.value} href={`/layanan-umat/new?type=${serviceType.value}`} className="block">{content}</Link>;
          })}
        </div>

        {unavailableServiceTypes.length > 0 && (
          <div className="border-t pt-5">
            <div className="mb-3 flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-muted-foreground" aria-hidden /><h2 className="text-sm font-semibold text-foreground">Layanan terbatas atau belum tersedia</h2></div>
            <ul className="divide-y rounded-lg border bg-card">
              {unavailableServiceTypes.map((serviceType) => {
                const roleRestricted = serviceType.value === 'permohonan_misa';
                return <li key={serviceType.value} className="flex items-center justify-between gap-3 px-4 py-3 text-sm"><span className="font-medium text-foreground">{serviceType.label}</span><span className="text-right text-xs text-muted-foreground">{roleRestricted ? 'Khusus Ketua Lingkungan' : 'Segera hadir'}</span></li>;
              })}
            </ul>
          </div>
        )}
      </section>}

      {view === 'requests' && <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            {isStaff ? 'Daftar Permohonan' : 'Permohonan Saya'}
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Lihat detail dan status permohonan pelayanan yang sudah diajukan.
          </p>
        </div>

        <SegmentedControl options={statuses} value={statusFilter} onChange={handleStatusFilter} />

        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Memuat permohonan">
            {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 rounded-lg" />)}
          </div>
        ) : isError && !data ? (
          <Card><CardContent><ErrorState title="Permohonan gagal dimuat" message="Periksa koneksi Anda dan coba lagi." onRetry={() => void refetch()} /></CardContent></Card>
        ) : services.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Belum ada permohonan pelayanan umat"
            action={{ label: 'Ajukan Intensi Misa', href: '/layanan-umat/new' }}
          />
        ) : (
          <div className="space-y-3">
            {services.map((service) => {
              return (
                <Link key={service.id} href={`/layanan-umat/${service.id}`}>
                  <Card className="cursor-pointer transition-colors hover:border-primary/50">
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-foreground">
                            {getServiceDisplayLabel(service.service_type, service.dynamic_fields)}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">{service.applicant_name}</p>

                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                            {isStaff && (
                              <span className="flex items-center gap-1">
                                <User className="h-4 w-4" />
                                {service.user?.name ?? '-'}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <CalendarDays className="h-4 w-4" />
                              {formatDate(service.created_at)}
                            </span>
                          </div>
                        </div>

                        <Badge className={getStatusColor(service.status)}>
                          {service.service_type === 'intensi_misa' && service.status === 'approved' ? 'Tercatat' : getStatusLabel(service.status)}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        <Pagination meta={meta} onPageChange={setPage} itemLabel="permohonan" />
      </section>}
    </div>
  );
}
