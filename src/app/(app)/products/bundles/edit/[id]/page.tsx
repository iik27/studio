'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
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
import { ArrowLeft, PlusCircle, X } from 'lucide-react';
import { useData } from '@/context/data-context';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

const choiceCategorySchema = z.object({
  id: z.string().optional(), // Keep track of existing categories
  title: z.string().min(1, 'Judul kategori tidak boleh kosong'),
  productIds: z.array(z.string()).min(1, 'Pilih setidaknya satu produk'),
  minSelection: z.coerce.number().min(1, 'Minimal pilihan harus 1 atau lebih'),
  maxSelection: z.coerce.number().min(1, 'Maksimal pilihan harus 1 atau lebih'),
}).refine(data => data.maxSelection >= data.minSelection, {
  message: 'Maksimal pilihan tidak boleh kurang dari minimal',
  path: ['maxSelection'],
});

const formSchema = z.object({
  name: z.string().min(3, { message: 'Nama paket minimal 3 karakter.' }),
  description: z.string().min(3, { message: 'Deskripsi minimal 3 karakter.' }),
  price: z.coerce.number().min(0, { message: 'Harga tidak boleh negatif.' }),
  image: z.string().url({ message: 'URL gambar tidak valid.' }).optional().or(z.literal('')),
  choiceCategories: z.array(choiceCategorySchema).min(1, 'Paket harus memiliki setidaknya satu kategori pilihan.'),
});

export default function EditBundlePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { products, bundles, updateBundle } = useData();

  const bundleId = params.id as string;
  const bundle = useMemo(() => bundles.find(b => b.id === bundleId), [bundles, bundleId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      image: '',
      choiceCategories: [],
    },
  });

  useEffect(() => {
    if (bundle) {
      form.reset(bundle);
    }
  }, [bundle, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "choiceCategories",
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!bundle) return;

    updateBundle(bundle.id, values);
    toast({
      title: 'Paket Diperbarui',
      description: `Paket "${values.name}" telah berhasil diperbarui.`,
    });
    router.push('/products');
  }
  
  if (!bundle) {
      return (
         <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-9 w-64" />
            </div>
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
      )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Ubah Paket</h1>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detail Paket</CardTitle>
              <CardDescription>
                Ubah informasi dasar untuk paket produk Anda.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Paket</FormLabel>
                      <FormControl>
                        <Input placeholder="cth. Paket Sarapan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Harga Paket</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="cth. 50000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Deskripsi Singkat</FormLabel>
                      <FormControl>
                        <Input placeholder="cth. Awali harimu dengan paket hemat ini" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>URL Gambar</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/image.jpg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Kategori Pilihan</CardTitle>
                        <CardDescription>
                            Atur pilihan item yang dapat dipilih pelanggan dalam paket ini.
                        </CardDescription>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ title: '', productIds: [], minSelection: 1, maxSelection: 1 })}
                    >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Tambah Kategori
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {fields.map((field, index) => (
                <div key={field.id} className="rounded-lg border p-4 space-y-4 relative bg-muted/20">
                  <div className="flex justify-between items-start">
                    <FormField
                      control={form.control}
                      name={`choiceCategories.${index}.title`}
                      render={({ field }) => (
                        <FormItem className="flex-grow">
                          <FormLabel>Judul Kategori Pilihan</FormLabel>
                          <FormControl>
                            <Input placeholder="cth. Pilih Minuman" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="ml-4 flex-shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                            <X className="h-4 w-4"/>
                        </Button>
                    )}
                  </div>
                  
                  <Controller
                    control={form.control}
                    name={`choiceCategories.${index}.productIds`}
                    render={({ field: { onChange, value } }) => (
                      <FormItem>
                        <FormLabel>Produk yang Tersedia</FormLabel>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 rounded-md border p-4 max-h-60 overflow-y-auto bg-background">
                          {products.map((product) => (
                            <div key={product.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={`product-${index}-${product.id}`}
                                checked={value?.includes(product.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? onChange([...(value ?? []), product.id])
                                    : onChange(value?.filter((id) => id !== product.id));
                                }}
                              />
                              <Label htmlFor={`product-${index}-${product.id}`} className="text-sm font-normal cursor-pointer">
                                {product.name}
                              </Label>
                            </div>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`choiceCategories.${index}.minSelection`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min. Pilihan</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`choiceCategories.${index}.maxSelection`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maks. Pilihan</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}
              <FormMessage>{form.formState.errors.choiceCategories?.root?.message}</FormMessage>

            </CardContent>
          </Card>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Batal
            </Button>
            <Button type="submit">Simpan Perubahan</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
