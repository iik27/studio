
'use client';

import * as React from 'react';
import { addDays, format } from 'date-fns';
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

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {
  const handlePresetClick = (days: number, type: 'past' | 'since' = 'past') => {
    const today = new Date();
    today.setHours(0,0,0,0);
    if (type === 'past') {
       setDate({
        from: addDays(today, -days),
        to: today,
      });
    } else {
       setDate({
        from: today,
        to: addDays(today, days),
      });
    }
   
  };

  const handleMonthPresetClick = (months: number, action: 'last' | 'this') => {
    const today = new Date();
    let from: Date;
    let to: Date;

    if (action === 'last') {
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - months, 1);
        from = lastMonth;
        to = new Date(today.getFullYear(), today.getMonth(), 0);
    } else { // this month
        from = new Date(today.getFullYear(), today.getMonth(), 1);
        to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }

    setDate({ from, to });
  };


  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-[300px] justify-start text-left font-normal',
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
        <PopoverContent className="w-auto p-0 flex" align="end">
            <div className="flex flex-col space-y-2 border-r p-4">
                 <Button variant="ghost" className="justify-start" onClick={() => setDate({from: new Date(), to: new Date()})}>Hari ini</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(1)}>Kemarin</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(3)}>3 hari lalu</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(7)}>7 hari lalu</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handlePresetClick(14)}>2 minggu lalu</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handleMonthPresetClick(1, 'this')}>Bulan ini</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => handleMonthPresetClick(1, 'last')}>Bulan lalu</Button>
                 <Button variant="ghost" className="justify-start" onClick={() => setDate(undefined)}>Semua</Button>
            </div>
            <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
                classNames={{
                  head_row: 'rdp-vhidden',
                }}
            />
        </PopoverContent>
      </Popover>
    </div>
  );
}
