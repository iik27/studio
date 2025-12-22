'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { useData } from '@/context/data-context';
import { Skeleton } from '@/components/ui/skeleton';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const daysOfWeek = [
  { id: 0, label: 'Min' },
  { id: 1, label: 'Sen' },
  { id: 2, label: 'Sel' },
  { id: 3, label: 'Rab' },
  { id: 4, label: 'Kam' },
  { id: 5, label: 'Jum' },
  { id: 6, label: 'Sab' },
];

const formSchema = z.object({
  code: z.string().min(3, { message: 'Kode voucher minimal 3 karakter.' }).toUpperCase(),
  type: z.enum(['fixed', 'percentage', 'bogo'], {
    required_error: 'Anda harus memilih tipe voucher.',
  }),
  value: z.coerce.number().min(0, { message: 'Nilai harus 0 atau lebih.' }),
  bogoBuy: z.coerce.number().optional(),
  bogoGet: z.coerce.number().optional(),
  bogoProductId: z.string().optional(),
  minPurchase: z.coerce.number().min(0).optional(),
  expiryDate: z.date({
    required_error: 'Tanggal kedaluwarsa harus diisi.',
  }),
  isActive: z.boolean().default(true),
  validDays: z.array(z.number()).optional(),
  validFromHour: z.coerce.number().optional(),
  validToHour: z.coerce.number().optional(),
}).refine(data => {
    if (data.type === 'bogo') {
        return data.bogoBuy && data.bogoGet && data.bogoProductId;
    }
    return true;
}, { message: "Untuk BOGO, 'Beli', 'Gratis', dan 'Produk' harus diisi.", path: ['bogoBuy'] });

export default function EditVoucherPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { vouchers, products, updateVoucher } = useData();

  const voucherId = params.id as string;
  const voucher = useMemo(() => vouchers.find(v => v.id === voucherId), [vouchers, voucherId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: '',
      type: 'fixed',
      value: 0,
      minPurchase: 0,
      isActive: true,
      validDays: [],
    },
  });
  
  const voucherType = form.watch('type');


  useEffect(() => {
    if (voucher) {
      form.reset({
        ...voucher,
        expiryDate: new Date(voucher.expiryDate),
      });
    }
  }, [voucher, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!voucher) return;

    updateVoucher(voucherId, values);

    toast({
      title: 'Voucher Diperbarui',
      description: `Voucher "${values.code}" telah berhasil diperbarui.`,
    });
    router.push('/vouchers');
  }
  
  if (!voucher) {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-9 w-64" />
            </div>
             <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-full max-w-lg" />
                </CardHeader>
                <CardContent className="space-y-6 mt-6">
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardContent>
             </Card>
        </div>
    );
  }

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Ubah Voucher</h1>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Detail Utama Voucher</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Kode Voucher</FormLabel>
                        <FormControl>
                          <Input placeholder="cth. WEEKEND10" {...field} />
                        </FormControl>
                        <FormDescription>
                          Kode unik yang digunakan pelanggan.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Tipe Voucher</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="fixed" />
                              </FormControl>
                              <FormLabel className="font-normal">Potongan Tetap (Rp)</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="percentage" />
                              </FormControl>
                              <FormLabel className="font-normal">Persentase (%)</FormLabel>
                            </FormItem>
                             <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="bogo" />
                              </FormControl>
                              <FormLabel className="font-normal">Beli X Gratis Y</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {voucherType === 'bogo' ? (
                     <Card className="bg-muted/30">
                        <CardContent className="pt-6 grid sm:grid-cols-3 gap-4">
                            <FormField control={form.control} name="bogoBuy" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Beli (X)</FormLabel>
                                    <FormControl><Input type="number" placeholder="cth. 2" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="bogoGet" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Gratis (Y)</FormLabel>
                                    <FormControl><Input type="number" placeholder="cth. 1" {...field} /></FormControl>
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="bogoProductId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Produk</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {products.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )} />
                        </CardContent>
                     </Card>
                  ) : (
                    <FormField
                      control={form.control}
                      name="value"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nilai Diskon</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="cth. 10000 atau 10" {...field} />
                          </FormControl>
                          <FormDescription>
                            Jumlah potongan (Rp) atau persentase (%).
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Aturan & Kondisi</CardTitle>
                  <CardDescription>Atur kondisi kapan voucher bisa digunakan.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="minPurchase"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Minimal Pembelian (Opsional)</FormLabel>
                            <FormControl>
                            <Input type="number" placeholder="cth. 100000" {...field} />
                            </FormControl>
                            <FormDescription>
                                Voucher hanya berlaku jika total belanja mencapai nominal ini. Biarkan 0 jika tidak ada.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="validDays"
                        render={() => (
                            <FormItem>
                                <div className="mb-4">
                                    <FormLabel>Hari Berlaku (Opsional)</FormLabel>
                                    <FormDescription>
                                        Pilih hari spesifik voucher ini dapat digunakan. Kosongkan untuk berlaku setiap hari.
                                    </FormDescription>
                                </div>
                                <div className="flex flex-wrap gap-4">
                                {daysOfWeek.map((day) => (
                                    <FormField
                                    key={day.id}
                                    control={form.control}
                                    name="validDays"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={day.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(day.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value ?? []), day.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== day.id
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                            {day.label}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid sm:grid-cols-2 gap-4">
                         <FormField
                            control={form.control}
                            name="validFromHour"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Jam Berlaku Dari (Opsional)</FormLabel>
                                    <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString()}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih jam mulai" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {Array.from({length: 24}, (_, i) => <SelectItem key={i} value={i.toString()}>{`${i.toString().padStart(2, '0')}:00`}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="validToHour"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Jam Berlaku Sampai (Opsional)</FormLabel>
                                     <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString()}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih jam selesai" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {Array.from({length: 24}, (_, i) => <SelectItem key={i} value={i.toString()}>{`${i.toString().padStart(2, '0')}:59`}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )}
                        />
                    </div>
                </CardContent>
              </Card>

            </div>
            <div className="lg:col-span-1 space-y-8">
              <Card>
                 <CardHeader>
                    <CardTitle>Status & Jadwal</CardTitle>
                 </CardHeader>
                 <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              Aktifkan Voucher
                            </FormLabel>
                            <FormDescription>
                              Jika aktif, voucher dapat langsung digunakan.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="expiryDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Tanggal Kedaluwarsa</FormLabel>
                          <DatePicker
                            date={field.value}
                            setDate={field.onChange}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 </CardContent>
              </Card>
              <div className="flex justify-end gap-2">
                 <Button type="button" variant="outline" onClick={() => router.back()}>
                  Batal
                </Button>
                <Button type="submit">Simpan Perubahan</Button>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
