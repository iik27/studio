
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

interface UserProfile {
    name: string;
    email: string;
    role: string;
    avatar: string;
}

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, { message: 'Password saat ini harus diisi.' }),
  newPassword: z.string().min(6, { message: 'Password baru minimal 6 karakter.' }),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Konfirmasi password tidak cocok dengan password baru.',
  path: ['confirmPassword'],
});

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // This code runs on the client-side
    const name = localStorage.getItem('userName');
    const email = localStorage.getItem('userEmail');
    const role = localStorage.getItem('userRole');
    const avatar = localStorage.getItem('userAvatar');

    if (name && email && role && avatar) {
      setUser({ name, email, role, avatar });
    } else {
      // Redirect to login if user data is not found
      router.push('/');
    }
  }, [router]);

  const form = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  function onSubmit(values: z.infer<typeof passwordFormSchema>) {
    setIsLoading(true);
    // Simulate password change logic
    setTimeout(() => {
      // The "correct" current password is the static one used for login
      if (values.currentPassword !== 'password') {
        toast({
          variant: 'destructive',
          title: 'Gagal Mengubah Password',
          description: 'Password saat ini yang Anda masukkan salah.',
        });
        setIsLoading(false);
        return;
      }

      // In a real app, you would now make an API call to update the password.
      // Since this is static, we'll just show a success message.
      toast({
        title: 'Password Berhasil Diubah',
        description: 'Anda dapat menggunakan password baru saat login berikutnya.',
      });
      form.reset();
      setIsLoading(false);
    }, 1000);
  }

  if (!user) {
    return null; // Or a loading skeleton
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Profil Pengguna</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Info Card */}
        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle>Informasi Akun</CardTitle>
                    <CardDescription>Detail akun Anda yang sedang aktif.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center text-center space-y-4">
                    <Avatar className="h-24 w-24 border-4 border-primary/20">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="text-3xl">{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                        <p className="text-xl font-semibold">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="capitalize text-sm">
                        {user.role}
                    </Badge>
                </CardContent>
            </Card>
        </div>

        {/* Change Password Card */}
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                <CardTitle>Ubah Password</CardTitle>
                <CardDescription>
                    Untuk keamanan, pastikan Anda menggunakan password yang kuat.
                </CardDescription>
                </CardHeader>
                <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="currentPassword"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password Saat Ini</FormLabel>
                            <FormControl>
                            <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="newPassword"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password Baru</FormLabel>
                            <FormControl>
                            <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Konfirmasi Password Baru</FormLabel>
                            <FormControl>
                            <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <div className="flex justify-end pt-2">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Simpan Perubahan
                        </Button>
                    </div>
                    </form>
                </Form>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
