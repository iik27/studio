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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {
  const handleSelectPreset = (preset: string) => {
    const now = new Date();
    switch (preset) {
      case 'today':
        setDate({ from: now, to: now });
        break;
      case 'yesterday':
        const yesterday = addDays(now, -1);
        setDate({ from: yesterday, to: yesterday });
        break;
      case 'last7':
        setDate({ from: addDays(now, -6), to: now });
        break;
      case 'last30':
        setDate({ from: addDays(now, -29), to: now });
        break;
      case 'thisMonth':
        setDate({ from: new Date(now.getFullYear(), now.getMonth(), 1), to: now });
        break;
      case 'lastMonth':
         const lastMonthFirstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
         const lastMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0);
        setDate({ from: lastMonthFirstDay, to: lastMonthLastDay });
        break;
    }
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
        <PopoverContent className="flex w-auto flex-col space-y-2 p-2 sm:flex-row sm:space-x-2 sm:space-y-0" align="end">
           <div className="flex flex-col space-y-2">
            <Select onValueChange={handleSelectPreset}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Preset" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="today">Hari Ini</SelectItem>
                <SelectItem value="yesterday">Kemarin</SelectItem>
                <SelectItem value="last7">7 Hari Terakhir</SelectItem>
                <SelectItem value="last30">30 Hari Terakhir</SelectItem>
                <SelectItem value="thisMonth">Bulan Ini</SelectItem>
                <SelectItem value="lastMonth">Bulan Lalu</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-md border">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={setDate}
              numberOfMonths={1}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
