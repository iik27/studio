
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { ArrowLeft, GripVertical } from 'lucide-react';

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
import { useData } from '@/context/data-context';
import { Skeleton } from '@/components/ui/skeleton';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Command, CommandInput, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';


const daysOfWeek = [
  { id: 0, label: 'Min' },
  { id: 1, label: 'Sen' },
  { id: 2, label: 'Sel' },
  { id: 3, label: 'Rab' },
  { id: 4, label: 'Kam' },
  { id: 5, label: 'Jum' },
  { id: 6, label: 'Sab' },
];

const emptyStringToUndefined = z.literal('').transform(() => undefined);

const formSchema = z.object({
  code: z.string().min(3, { message: 'Kode voucher minimal 3 karakter.' }).toUpperCase(),
  type: z.enum(['fixed', 'percentage', 'bogo'], {
    required_error: 'Anda harus memilih tipe voucher.',
  }),
  value: z.coerce.number().min(0, { message: 'Nilai harus 0 atau lebih.' }).optional(),

  bogoBuyProductId: z.string().optional(),
  bogoBuyQuantity: z.coerce.number().optional(),
  bogoGetProductId: z.string().optional(),
  bogoGetQuantity: z.coerce.number().optional(),

  minPurchase: z.coerce.number().min(0).optional(),
  maxDiscount: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.coerce.number().min(0).optional()
  ),
  applicableTo: z.enum(['all', 'products', 'categories']).default('all'),
  applicableProductIds: z.array(z.string()).optional(),
  applicableCategories: z.array(z.string()).optional(),

  isActive: z.boolean().default(true),
  validDays: z.array(z.number()).optional(),
  validFromHour: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
  validToHour: z.preprocess((val) => (val === "" ? undefined : val), z.coerce.number().optional()),
  usageLimit: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.coerce.number().min(0).optional()
  ),
}).refine(data => {
    if (data.type === 'fixed' || data.type === 'percentage') {
        return data.value !== undefined && data.value >= 0;
    }
    return true;
}, { message: "Nilai diskon harus diisi untuk tipe voucher ini.", path: ['value'] })
.refine(data => {
    if (data.type === 'bogo') {
        return data.bogoBuyProductId && data.bogoBuyQuantity && data.bogoGetProductId && data.bogoGetQuantity;
    }
    return true;
}, { message: "Semua field BOGO harus diisi.", path: ['bogoBuyProductId'] })
.refine(data => (data.validFromHour === undefined) === (data.validToHour === undefined), {
    message: "Jam mulai dan selesai harus diisi bersamaan.",
    path: ['validToHour'],
})
.refine(data => {
    if (data.validFromHour !== undefined && data.validToHour !== undefined) {
        return data.validToHour > data.validFromHour;
    }
    return true;
}, {
    message: "Jam selesai harus setelah jam mulai.",
    path: ['validToHour'],
});


export default function EditVoucherPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { vouchers, products, updateVoucher } = useData();

  const voucherId = params.id as string;
  const voucher = useMemo(() => vouchers.find(v => v.id === voucherId), [vouchers, voucherId]);
  
  const productCategories = useMemo(() => Array.from(new Set(products.map(p => p.category))), [products]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: '',
      type: 'fixed',
      value: 0,
      minPurchase: 0,
      isActive: true,
      validDays: [],
      applicableTo: 'all',
      applicableProductIds: [],
      applicableCategories: [],
    },
  });
  
  const voucherType = form.watch('type');
  const applicableTo = form.watch('applicableTo');


  useEffect(() => {
    if (voucher) {
      form.reset({
        ...voucher,
        value: voucher.value ?? '',
        maxDiscount: voucher.maxDiscount ?? '',
        usageLimit: voucher.usageLimit ?? '',
        minPurchase: voucher.minPurchase ?? '',
        bogoBuyQuantity: voucher.bogoBuyQuantity ?? '',
        bogoGetQuantity: voucher.bogoGetQuantity ?? '',
        validFromHour: voucher.validFromHour ?? '',
        validToHour: voucher.validToHour ?? '',
      });
    }
  }, [voucher, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!voucher) return;
    
    const finalValues = {
        ...values,
        value: values.type === 'bogo' ? 0 : values.value ?? 0,
    }

    updateVoucher(voucherId, finalValues);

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
                        <CardHeader>
                            <CardTitle className="text-lg">Aturan Beli X Gratis Y</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <FormField control={form.control} name="bogoBuyProductId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Produk yang Dibeli</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih produk..." /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {products.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="bogoBuyQuantity" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Jumlah Beli</FormLabel>
                                    <FormControl><Input type="number" placeholder="cth. 2" {...field} value={field.value ?? ''} /></FormControl>
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="bogoGetProductId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Produk yang Digratiskan</FormLabel>
                                     <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih produk..." /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {products.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="bogoGetQuantity" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Jumlah Gratis</FormLabel>
                                    <FormControl><Input type="number" placeholder="cth. 1" {...field} value={field.value ?? ''} /></FormControl>
                                </FormItem>
                            )} />
                        </CardContent>
                     </Card>
                  ) : (
                    <div className="space-y-6">
                        <FormField
                            control={form.control}
                            name="value"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Nilai Diskon</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="cth. 10000 atau 10" {...field} value={field.value ?? ''} />
                                </FormControl>
                                <FormDescription>
                                    Jumlah potongan (Rp) atau persentase (%).
                                </FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        {voucherType === 'percentage' && (
                            <FormField
                                control={form.control}
                                name="maxDiscount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Maksimum Diskon (Opsional)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="cth. 20000" {...field} value={field.value ?? ''} />
                                        </FormControl>
                                        <FormDescription>
                                            Batas atas untuk diskon persentase. Biarkan kosong jika tanpa batas.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Aturan & Kondisi</CardTitle>
                  <CardDescription>Atur kondisi kapan voucher bisa digunakan.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {voucherType !== 'bogo' && (
                      <FormField
                        control={form.control}
                        name="applicableTo"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Berlaku Untuk</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0"
                              >
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl><RadioGroupItem value="all" /></FormControl>
                                  <FormLabel className="font-normal">Semua Item</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl><RadioGroupItem value="products" /></FormControl>
                                  <FormLabel className="font-normal">Produk Tertentu</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl><RadioGroupItem value="categories" /></FormControl>
                                  <FormLabel className="font-normal">Kategori Tertentu</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    
                    {applicableTo === 'products' && voucherType !== 'bogo' && (
                      <FormField
                          control={form.control}
                          name="applicableProductIds"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pilih Produk</FormLabel>
                               <Controller
                                  control={form.control}
                                  name="applicableProductIds"
                                  render={({ field }) => (
                                    <Popover>
                                      <PopoverTrigger asChild>
                                        <FormControl>
                                          <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value?.length && "text-muted-foreground")}>
                                             <span className="truncate">
                                              {field.value?.length ? `${field.value.length} produk terpilih` : "Pilih produk..."}
                                            </span>
                                            <GripVertical className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                          </Button>
                                        </FormControl>
                                      </PopoverTrigger>
                                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <Command>
                                          <CommandInput placeholder="Cari produk..." />
                                          <CommandEmpty>Produk tidak ditemukan.</CommandEmpty>
                                          <CommandGroup className='max-h-60 overflow-y-auto'>
                                            {products.map(product => (
                                              <CommandItem
                                                value={product.name}
                                                key={product.id}
                                                onSelect={() => {
                                                  const selected = field.value || [];
                                                  const isSelected = selected.includes(product.id);
                                                  field.onChange(isSelected ? selected.filter(id => id !== product.id) : [...selected, product.id]);
                                                }}
                                              >
                                                 <Checkbox className="mr-2" checked={field.value?.includes(product.id)} />
                                                {product.name}
                                              </CommandItem>
                                            ))}
                                          </CommandGroup>
                                        </Command>
                                      </PopoverContent>
                                    </Popover>
                                  )}
                                />
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {field.value?.map(id => {
                                    const product = products.find(p => p.id === id);
                                    return product ? <Badge key={id} variant="secondary">{product.name}</Badge> : null;
                                  })}
                                </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                    )}

                    {applicableTo === 'categories' && voucherType !== 'bogo' && (
                       <FormField
                          control={form.control}
                          name="applicableCategories"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pilih Kategori</FormLabel>
                               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 rounded-md border p-4">
                                {productCategories.map((category) => (
                                  <div key={category} className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`category-${category}`}
                                      checked={field.value?.includes(category)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...(field.value ?? []), category])
                                          : field.onChange(field.value?.filter((c) => c !== category));
                                      }}
                                    />
                                    <FormLabel htmlFor={`category-${category}`} className="text-sm font-normal cursor-pointer">
                                      {category}
                                    </FormLabel>
                                  </div>
                                ))}
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                    )}

                    <FormField
                        control={form.control}
                        name="minPurchase"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Minimal Pembelian (Opsional)</FormLabel>
                            <FormControl>
                            <Input type="number" placeholder="cth. 100000" {...field} value={field.value ?? ''} />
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
                        name="usageLimit"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Batas Penggunaan (Opsional)</FormLabel>
                            <FormControl>
                            <Input type="number" placeholder="cth. 100" {...field} value={field.value ?? ''} />
                            </FormControl>
                            <FormDescription>
                                Berapa kali voucher ini dapat digunakan secara total. Biarkan kosong jika tanpa batas.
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
                                    <Select onValueChange={(value) => field.onChange(value === "kosong" ? "" : value)} value={field.value?.toString() ?? ''}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih jam mulai" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="kosong">Kosong</SelectItem>
                                            {Array.from({length: 24}, (_, i) => <SelectItem key={i} value={String(i)}>{`${String(i).padStart(2, '0')}:00`}</SelectItem>)}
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
                                     <Select onValueChange={(value) => field.onChange(value === "kosong" ? "" : value)} value={field.value?.toString() ?? ''}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Pilih jam selesai" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="kosong">Kosong</SelectItem>
                                            {Array.from({length: 24}, (_, i) => <SelectItem key={i} value={String(i)}>{`${String(i).padStart(2, '0')}:59`}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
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
                    <CardTitle>Status</CardTitle>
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

    
