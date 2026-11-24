'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
  DAY_NAMES,
  DAY_NAMES_FULL,
  formatLocalDate,
  getMonthDays,
  MONTH_NAMES,
} from '@/lib/calendar';
import type { HolidayInfo } from '@/hooks/useHolidays';
import type { CalendarEvent } from '@/types';

interface MonthCalendarSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visibleMonth: Date;
  selectedDate: string;
  today: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  holidays: Map<string, HolidayInfo>;
  canGoNext: boolean;
  onNavigateMonth: (delta: number) => void;
  onSelectDate: (date: string) => void;
}

export function MonthCalendarSheet({
  open,
  onOpenChange,
  visibleMonth,
  selectedDate,
  today,
  eventsByDate,
  holidays,
  canGoNext,
  onNavigateMonth,
  onSelectDate,
}: MonthCalendarSheetProps) {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const days = getMonthDays(year, month);

  const selectDate = (date: string) => {
    onSelectDate(date);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="full" label="Pilih tanggal dari kalender bulan">
      <SheetContent className="gap-0 overflow-y-auto p-0">
        <SheetHeader className="border-b px-4 py-4">
          <div>
            <SheetTitle>Pilih tanggal</SheetTitle>
            <p className="mt-1 text-sm text-muted-foreground">Lihat agenda dan ketersediaan dalam satu bulan.</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup kalender bulan"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </SheetHeader>

        <div className="flex items-center justify-between px-4 py-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11"
            onClick={() => onNavigateMonth(-1)}
            aria-label="Bulan sebelumnya"
            data-sheet-autofocus
          >
            <ChevronLeft aria-hidden />
          </Button>
          <h3 className="text-base font-semibold" aria-live="polite">
            {MONTH_NAMES[month]} {year}
          </h3>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11"
            onClick={() => onNavigateMonth(1)}
            disabled={!canGoNext}
            aria-label="Bulan berikutnya"
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>

        <div className="grid grid-cols-7 border-y bg-muted/30">
          {DAY_NAMES.map((name, index) => (
            <div key={name} className="py-2 text-center text-xs font-medium text-muted-foreground">
              <abbr title={DAY_NAMES_FULL[index]} className="no-underline">{name}</abbr>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 border-l">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="min-h-14 border-b border-r bg-muted/15" aria-hidden />;
            }

            const date = new Date(year, month, day);
            const dateValue = formatLocalDate(date);
            const eventCount = eventsByDate.get(dateValue)?.length ?? 0;
            const holiday = holidays.get(dateValue);
            const isSelected = dateValue === selectedDate;
            const isToday = dateValue === today;
            const isRedDay = date.getDay() === 0 || !!holiday;
            const countText = eventCount === 0 ? 'tidak ada agenda' : `${eventCount} agenda`;

            return (
              <button
                key={dateValue}
                type="button"
                onClick={() => selectDate(dateValue)}
                aria-pressed={isSelected}
                aria-current={isToday ? 'date' : undefined}
                aria-label={`${DAY_NAMES_FULL[date.getDay()]}, ${day} ${MONTH_NAMES[month]} ${year}, ${countText}${holiday ? `, ${holiday.name}` : ''}`}
                className={cn(
                  'relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 border-b border-r p-1 transition-colors',
                  'focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-accent active:bg-accent',
                )}
              >
                <span className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold',
                  isToday && !isSelected && 'ring-2 ring-primary',
                  isRedDay && !isSelected && 'text-destructive',
                )}>
                  {day}
                </span>
                <span className={cn(
                  'min-h-3 text-[9px] leading-3',
                  isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground',
                )}>
                  {eventCount > 0 ? `${eventCount} agenda` : ''}
                </span>
                {holiday && !isSelected && (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-auto border-t px-4 py-4 text-xs leading-relaxed text-muted-foreground">
          Pilih tanggal untuk kembali ke agenda harian. Tanggal lampau tetap dapat dilihat sebagai riwayat.
        </div>
      </SheetContent>
    </Sheet>
  );
}

