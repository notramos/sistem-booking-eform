'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePendingBookings } from '@/hooks/useBookings';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { formatDate, formatTime, getInitials, getStatusColor, getStatusLabel, getRoomDisplayLabel } from '@/lib/utils';
import { PURPOSE_LABELS } from '@/lib/constants';
import { XCircle, CalendarDays, Clock, Users, ClipboardList, Church, Tag, ChevronRight, MapPin } from 'lucide-react';

const PATTERN_LABELS: Record<string, string> = { weekly: 'Mingguan', monthly: 'Bulanan' };

export function BookingApprovalsTab() {
  const { hasAnyRole } = useAuth();
  const [page, setPage] = useState(1);
  const { data: pendingData, isLoading, isError, refetch } = usePendingBookings(hasAnyRole(['sekretariat', 'p2', 'pastor', 'it_admin']), page);

  const bookings = pendingData?.data ?? [];

  if (isLoading) {
    return <Spinner size="lg" center label="Memuat data persetujuan..." />;
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex flex-col items-center gap-4 text-center">
            <XCircle className="h-12 w-12 text-destructive" aria-hidden />
            <p className="text-muted-foreground">Gagal memuat data booking</p>
            <Button variant="outline" onClick={() => refetch()}>Muat Ulang</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ClipboardList}
              title="Semua sudah diproses"
              description="Tidak ada booking yang menunggu persetujuan"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {bookings.map((booking, index) => {
            const dynamicFieldsCount = booking.service_details
              ? Object.values(booking.service_details.dynamic_fields ?? {}).filter((value) => value !== null && value !== '').length
              : 0;

            return (
              <Link
                key={booking.id}
                href={`/booking/${booking.id}`}
                className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Card className="overflow-hidden transition-colors group-hover:border-primary/45">
                  <CardContent className="p-4 sm:px-5 sm:py-4">
                    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                      <div className="flex min-w-0 items-start gap-3">
                        <Avatar className="h-9 w-9 shrink-0">
                          <AvatarFallback className="text-xs">
                            {getInitials(booking.user?.name ?? '?')}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-xs font-medium tabular-nums text-muted-foreground">
                              #{((page - 1) * 15) + index + 1}
                            </span>
                            <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground sm:text-base">
                              {booking.title}
                            </h3>
                            {booking.service_details && (
                              <Badge variant="outline" className="shrink-0 gap-1 text-xs">
                                <Church className="h-3 w-3" aria-hidden /> Pelayanan Gereja
                                {dynamicFieldsCount > 0 ? ` · ${dynamicFieldsCount} detail` : ''}
                              </Badge>
                            )}
                            {booking.booking_type === 'rutin' && (
                              <Badge variant="outline" className="shrink-0 text-xs">
                                Rutin{booking.recurring_pattern ? ` · ${PATTERN_LABELS[booking.recurring_pattern] ?? booking.recurring_pattern}` : ''} · {booking.recurring_dates?.length ?? 0} tanggal
                              </Badge>
                            )}
                          </div>

                          <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
                            {booking.user?.name}
                            {booking.user?.department ? ` · ${booking.user.department}` : ''}
                            {booking.contact_person ? ` · ${booking.contact_person}` : ''}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground sm:text-sm">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              {getRoomDisplayLabel(booking.room)}
                              {(booking.room?.building || booking.room?.floor) && (
                                <span className="text-muted-foreground/80">
                                  · {booking.room?.building}{booking.room?.floor ? ` Lt.${booking.room.floor}` : ''}
                                </span>
                              )}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              {booking.booking_type === 'rutin' && booking.recurring_dates && booking.recurring_dates.length > 1
                                ? `${formatDate(booking.recurring_dates[0])} - ${formatDate(booking.recurring_dates[booking.recurring_dates.length - 1])}`
                                : formatDate(booking.booking_date)}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                            </span>
                            {booking.purpose_type && (
                              <span className="flex items-center gap-1.5">
                                <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                {PURPOSE_LABELS[booking.purpose_type] ?? booking.purpose_type}
                              </span>
                            )}
                            {booking.expected_attendees ? (
                              <span className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                {booking.expected_attendees} orang
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t pt-3 md:flex-col md:items-end md:border-t-0 md:pt-0">
                        <div className="flex flex-wrap items-center gap-2 md:justify-end">
                          <Badge className={`${getStatusColor(booking.status)} shrink-0 text-xs`}>
                            {getStatusLabel(booking.status)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Diajukan {formatDate(booking.created_at, 'long')}
                          </span>
                        </div>
                        <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
                          Lihat Detail
                          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <Pagination meta={pendingData?.meta} onPageChange={setPage} itemLabel="booking" />
    </div>
  );
}
