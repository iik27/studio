
'use client';

import * as React from 'react';
import { format, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from './separator';
import { useIsMobile } from '@/hooks/use-mobile';

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {
  const isMobile = useIsMobile();
    
  const handlePresetClick = (days: number) => {
    const today = new Date();
    setDate({
      from: subDays(today, days > 0 ? days - 1 : 0),
      to: today,
    });
  };

  const handleThisMonthClick = () => {
    const today = new Date();
    setDate({
      from: startOfMonth(today),
      to: endOfMonth(today),
    });
  };

  const handleLastMonthClick = () => {
    const today = new Date();
    const lastMonth = subDays(today, 30);
    setDate({
      from: startOfMonth(lastMonth),
      to: endOfMonth(lastMonth),
    });
  };

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-full sm:w-[300px] justify-start text-left font-normal',
              !date && 'text-muted-foreground'
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, 'LLL dd, y')} -{' '}
                  {format(date.to, 'LLL dd, y')}
                </>
              ) : (
                format(date.from, 'LLL dd, y')
              )
            ) : (
              <span>Pilih rentang tanggal</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 flex flex-col sm:flex-row" align="end">
            <div className="flex flex-col space-y-2 border-b sm:border-b-0 sm:border-r p-4">
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(1)}>Hari ini</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(7)}>7 Hari Terakhir</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(30)}>30 Hari Terakhir</Button>
                 <Separator />
                 <Button variant="ghost" className="justify-start" onClick={handleThisMonthClick}>Bulan Ini</Button>
                 <Button variant="ghost" className="justify-start" onClick={handleLastMonthClick}>Bulan Lalu</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => setDate(undefined)}>Semua Waktu</Button>
            </div>
            <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={isMobile ? 1 : 2}
                classNames={{
                  head_row: "rdp-vhidden",
                  weekday: "rdp-vhidden"
                }}
            />
        </PopoverContent>
      </Popover>
    </div>
  );
}
