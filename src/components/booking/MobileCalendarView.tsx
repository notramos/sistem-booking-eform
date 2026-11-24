'use client';

import Link from 'next/link';
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, ListChecks, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DailyAgendaList } from '@/components/booking/DailyAgendaList';
import { MonthCalendarSheet } from '@/components/booking/MonthCalendarSheet';
import { WeekDateStrip } from '@/components/booking/WeekDateStrip';
import { MONTH_NAMES, parseLocalDate, formatLocalDate } from '@/lib/calendar';
import { BOOKING_MIN_ADVANCE_DAYS } from '@/lib/constants';
import type { HolidayInfo } from '@/hooks/useHolidays';
import type { CalendarEvent } from '@/types';

interface MobileCalendarViewProps {
  selectedDate: string;
  today: string;
  minDate: string;
  maxDate: string;
  visibleMonth: Date;
  eventsByDate: Map<string, CalendarEvent[]>;
  holidays: Map<string, HolidayInfo>;
  monthOpen: boolean;
  canGoNextMonth: boolean;
  onMonthOpenChange: (open: boolean) => void;
  onNavigateVisibleMonth: (delta: number) => void;
  onSelectDate: (date: string) => void;
  onShowGuide: () => void;
  onShowRules: () => void;
}

export function MobileCalendarView({
  selectedDate,
  today,
  minDate,
  maxDate,
  visibleMonth,
  eventsByDate,
  holidays,
  monthOpen,
  canGoNextMonth,
  onMonthOpenChange,
  onNavigateVisibleMonth,
  onSelectDate,
  onShowGuide,
  onShowRules,
}: MobileCalendarViewProps) {
  const selected = parseLocalDate(selectedDate);
  const selectedEvents = eventsByDate.get(selectedDate) ?? [];
  const holiday = holidays.get(selectedDate);
  const isPast = selectedDate < today;
  const isTooSoon = selectedDate >= today && selectedDate < minDate;
  const isBeyondLimit = selectedDate > maxDate;
  const isBookable = !isPast && !isTooSoon && !isBeyondLimit;
  const fullDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(selected);

  const selectDate = (date: string) => {
    onSelectDate(date);
  };

  const moveSelectedMonth = (amount: number) => {
    const targetYear = selected.getFullYear();
    const targetMonth = selected.getMonth() + amount;
    const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
    const target = new Date(targetYear, targetMonth, Math.min(selected.getDate(), lastDay));
    selectDate(formatLocalDate(target));
  };

  const goToday = () => selectDate(today);

  return (
    <div className="-mx-4 border-y bg-card sm:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-11 w-11"
          onClick={() => moveSelectedMonth(-1)}
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeft aria-hidden />
        </Button>
        <div className="text-center">
          <h2 className="text-base font-semibold" aria-live="polite">
            {MONTH_NAMES[selected.getMonth()]} {selected.getFullYear()}
          </h2>
          <button
            type="button"
            onClick={goToday}
            className="mt-0.5 min-h-6 text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Kembali ke hari ini
          </button>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-11 w-11"
          onClick={() => moveSelectedMonth(1)}
          disabled={selectedDate.slice(0, 7) >= maxDate.slice(0, 7)}
          aria-label="Bulan berikutnya"
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>

      <WeekDateStrip
        selectedDate={selectedDate}
        today={today}
        maxDate={maxDate}
        eventsByDate={eventsByDate}
        holidays={holidays}
        onSelectDate={selectDate}
      />

      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{fullDate}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {holiday ? holiday.name : `${selectedEvents.length} agenda pada tanggal ini`}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-10 shrink-0"
          onClick={() => onMonthOpenChange(true)}
        >
          <CalendarDays aria-hidden />
          Lihat bulan
        </Button>
      </div>

      <div className="flex items-center gap-4 border-b px-4 py-2.5 text-xs">
        <button
          type="button"
          onClick={onShowGuide}
          className="inline-flex min-h-8 items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ListChecks className="h-4 w-4" aria-hidden />
          Cara memesan
        </button>
        <button
          type="button"
          onClick={onShowRules}
          className="inline-flex min-h-8 items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ScrollText className="h-4 w-4" aria-hidden />
          Tata tertib
        </button>
      </div>

      <DailyAgendaList events={selectedEvents} />

      <div className="sticky bottom-0 z-10 border-t bg-background px-4 py-3">
        {isBookable ? (
          <Button asChild className="h-11 w-full">
            <Link href={`/booking/new?date=${selectedDate}`}>
              <CalendarPlus aria-hidden />
              Booking {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(selected)}
            </Link>
          </Button>
        ) : (
          <p className="rounded-md bg-muted px-3 py-2.5 text-center text-xs leading-relaxed text-muted-foreground" role="status">
            {isPast
              ? 'Tanggal ini sudah lewat dan hanya dapat dilihat sebagai riwayat.'
              : isTooSoon
                ? `Booking paling cepat dapat diajukan H+${BOOKING_MIN_ADVANCE_DAYS}.`
                : 'Tanggal ini berada di luar periode booking yang tersedia.'}
          </p>
        )}
      </div>

      <MonthCalendarSheet
        open={monthOpen}
        onOpenChange={onMonthOpenChange}
        visibleMonth={visibleMonth}
        selectedDate={selectedDate}
        today={today}
        eventsByDate={eventsByDate}
        holidays={holidays}
        canGoNext={canGoNextMonth}
        onNavigateMonth={onNavigateVisibleMonth}
        onSelectDate={selectDate}
      />
    </div>
  );
}

