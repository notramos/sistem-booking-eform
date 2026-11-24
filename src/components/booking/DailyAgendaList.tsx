'use client';

import Link from 'next/link';
import { CalendarDays, Clock, Eye, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getStatusColor, getStatusLabel } from '@/lib/utils';
import { formatCalendarTime } from '@/lib/calendar';
import type { CalendarEvent } from '@/types';

interface DailyAgendaListProps {
  events: CalendarEvent[];
}

function AgendaContent({ event }: { event: CalendarEvent }) {
  return (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium leading-snug text-foreground">{event.title}</p>
          <Badge className={`${getStatusColor(event.status)} shrink-0 text-[10px]`}>
            {event.extendedProps?.status_label ?? getStatusLabel(event.status)}
          </Badge>
        </div>
        <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {formatCalendarTime(event.start_time)} - {formatCalendarTime(event.end_time)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {event.room}
          </span>
        </div>
        {!event.can_view_detail && (
          <p className="mt-2 text-xs text-muted-foreground">
            Detail hanya tersedia untuk pemilik booking dan staf berwenang.
          </p>
        )}
      </div>
      {event.can_view_detail && <Eye className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />}
    </>
  );
}

export function DailyAgendaList({ events }: DailyAgendaListProps) {
  const sortedEvents = [...events].sort((a, b) => a.start_time.localeCompare(b.start_time));

  if (sortedEvents.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-10 text-center" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
          <CalendarDays className="h-5 w-5" aria-hidden />
        </span>
        <h3 className="mt-3 text-sm font-semibold text-foreground">Belum ada agenda</h3>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
          Tidak ada booking disetujui atau selesai pada tanggal ini.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y" role="list" aria-label="Agenda tanggal terpilih">
      {sortedEvents.map((event) => {
        const className = 'flex w-full items-start gap-3 px-4 py-4 text-left transition-colors';

        if (!event.can_view_detail) {
          return (
            <article key={event.id} className={className} role="listitem">
              <AgendaContent event={event} />
            </article>
          );
        }

        return (
          <div key={event.id} role="listitem">
            <Link
              href={`/booking/${event.booking_id ?? event.id}`}
              className={`${className} hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`}
            >
              <AgendaContent event={event} />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

