'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  addCalendarDays,
  DAY_NAMES,
  DAY_NAMES_FULL,
  formatLocalDate,
  parseLocalDate,
  startOfCalendarWeek,
} from '@/lib/calendar';
import type { HolidayInfo } from '@/hooks/useHolidays';
import type { CalendarEvent } from '@/types';

interface WeekDateStripProps {
  selectedDate: string;
  today: string;
  maxDate: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  holidays: Map<string, HolidayInfo>;
  onSelectDate: (date: string) => void;
}

export function WeekDateStrip({
  selectedDate,
  today,
  maxDate,
  eventsByDate,
  holidays,
  onSelectDate,
}: WeekDateStripProps) {
  const selected = parseLocalDate(selectedDate);
  const weekStart = startOfCalendarWeek(selected);
  const weekDates = Array.from({ length: 7 }, (_, index) => addCalendarDays(weekStart, index));
  const weekEnd = weekDates[6];
  const rangeLabel = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: weekStart.getMonth() === weekEnd.getMonth() ? undefined : 'short',
  }).format(weekStart);
  const rangeEndLabel = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: weekStart.getFullYear() === weekEnd.getFullYear() ? undefined : 'numeric',
  }).format(weekEnd);

  const moveWeek = (amount: number) => {
    const target = formatLocalDate(addCalendarDays(selected, amount * 7));
    onSelectDate(target > maxDate ? maxDate : target);
  };

  return (
    <section aria-label="Pilih tanggal dalam minggu">
      <div className="flex items-center justify-between px-4 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11"
          onClick={() => moveWeek(-1)}
          aria-label="Minggu sebelumnya"
        >
          <ChevronLeft aria-hidden />
        </Button>
        <p className="text-sm font-medium text-foreground">
          {rangeLabel} - {rangeEndLabel}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11"
          onClick={() => moveWeek(1)}
          disabled={selectedDate >= maxDate}
          aria-label="Minggu berikutnya"
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>

      <div className="grid grid-cols-7 border-y bg-background">
        {weekDates.map((date) => {
          const dateValue = formatLocalDate(date);
          const eventCount = eventsByDate.get(dateValue)?.length ?? 0;
          const holiday = holidays.get(dateValue);
          const isSelected = dateValue === selectedDate;
          const isToday = dateValue === today;
          const isRedDay = date.getDay() === 0 || !!holiday;
          const eventText = eventCount === 0 ? 'tidak ada agenda' : `${eventCount} agenda`;

          return (
            <button
              key={dateValue}
              type="button"
              onClick={() => onSelectDate(dateValue)}
              aria-pressed={isSelected}
              aria-label={`${DAY_NAMES_FULL[date.getDay()]}, ${date.getDate()} ${new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(date)}, ${eventText}${holiday ? `, ${holiday.name}` : ''}`}
              className={cn(
                'relative flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1 border-r px-0.5 text-center transition-colors last:border-r-0',
                'focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-foreground hover:bg-accent active:bg-accent',
              )}
            >
              <span className={cn(
                'text-[10px] font-medium uppercase',
                isSelected ? 'text-primary-foreground/80' : isRedDay ? 'text-destructive' : 'text-muted-foreground',
              )}>
                {DAY_NAMES[date.getDay()]}
              </span>
              <span className="text-base font-semibold leading-none">{date.getDate()}</span>
              <span className={cn(
                'min-h-3 text-[9px] leading-3',
                isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground',
              )}>
                {eventCount > 0 ? eventCount : isToday ? 'Hari ini' : ''}
              </span>
              {holiday && !isSelected && (
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

