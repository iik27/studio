import LoginForm from '@/components/auth/login-form';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Package } from 'lucide-react';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-2">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center items-center gap-3">
              <Package className="w-10 h-10 text-primary" />
              <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
                Kasirin
              </h1>
            </div>
            <CardDescription className="pt-2">
              Selamat datang kembali! Silakan masuk untuk melanjutkan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
