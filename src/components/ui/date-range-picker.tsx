
'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import Flatpickr from 'react-flatpickr';
import 'flatpickr/dist/themes/material_blue.css';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {
  const fp = React.useRef<any>(null);

  const handleDateChange = (dates: Date[]) => {
    if (dates.length === 2) {
      setDate({ from: dates[0], to: dates[1] });
    }
  };

  return (
    <div className={cn('grid gap-2', className)}>
      <div className="relative w-full sm:w-[300px]">
        <Flatpickr
          ref={fp}
          options={{
            mode: 'range',
            dateFormat: 'M d, Y',
            defaultDate: date ? [date.from, date.to].filter(Boolean) as Date[] : [],
          }}
          value={date ? [date.from, date.to].filter(Boolean) as Date[] : []}
          onChange={handleDateChange}
          className="invisible" // Hide the actual input
        />
        <Button
          id="date"
          variant={'outline'}
          className={cn(
            'w-full justify-start text-left font-normal',
            !date && 'text-muted-foreground'
          )}
          onClick={() => fp.current?.flatpickr.toggle()}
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
      </div>
    </div>
  );
}
