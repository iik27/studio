
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User } from '@/lib/types';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Nama harus memiliki setidaknya 2 karakter.' }),
  email: z.string().email({ message: 'Format email tidak valid.' }),
  role: z.enum(['admin', 'cashier'], { required_error: 'Peran harus dipilih.' }),
});

interface EditUserDialogProps {
  isOpen: boolean;
  onOpenChange: () => void;
  user: User;
  onUserUpdated: (updatedUser: Omit<User, 'id' | 'avatar'>) => void;
}

export default function EditUserDialog({
  isOpen,
  onOpenChange,
  user,
  onUserUpdated,
}: EditUserDialogProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
  
  useEffect(() => {
    form.reset({
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }, [user, form]);

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onUserUpdated(values);
  };
  
  const handleResetPassword = () => {
    toast({
        title: "Password Direset",
        description: `Password untuk ${user.name} telah direset ke default.`,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ubah Data Pengguna</DialogTitle>
          <DialogDescription>
            Ubah detail untuk pengguna {user.name}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Lengkap</FormLabel>
                  <FormControl>
                    <Input placeholder="cth. Budi" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="cth. budi@email.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Peran</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih peran..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="cashier">Kasir</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <Separator className="my-6" />
             <div className="space-y-2 text-sm">
                <p className="font-medium">Manajemen Password</p>
                <div className="flex items-center justify-between rounded-lg border p-3">
                    <p className="text-muted-foreground">Reset password pengguna ke default.</p>
                     <Button type="button" variant="secondary" onClick={handleResetPassword}>Reset</Button>
                </div>
            </div>
            <DialogFooter className='pt-6'>
              <Button type="button" variant="outline" onClick={onOpenChange}>
                Batal
              </Button>
              <Button type="submit">Simpan Perubahan</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    