'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email atau username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data.email, data.password);
      router.push('/dashboard');
    } catch (error: unknown) {
      const response = error as { message?: string };
      setError('root', { message: response?.message || 'Email, username, atau password tidak sesuai' });
    }
  };

  return (
    <AuthLayout
      title="Masuk ke AlbertusKU"
      description="Gunakan akun paroki Anda untuk melanjutkan ke pelayanan dan peminjaman ruangan."
      footer={(
        <>
          Belum punya akun?{' '}
          <Link href="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
            Daftar akun
          </Link>
        </>
      )}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {errors.root && (
          <div className="rounded-md border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive" role="alert">
            {errors.root.message}
          </div>
        )}

        <Input
          label="Email atau username"
          type="text"
          autoComplete="username"
          placeholder="Masukkan email atau username"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Masukkan password"
            className="pr-12"
            error={errors.password?.message}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-1.5 top-7 flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </div>

        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Lupa password?
          </Link>
        </div>

        <Button type="submit" loading={isSubmitting} className="h-11 w-full text-base">
          {!isSubmitting && <LogIn className="h-4 w-4" aria-hidden />}
          Masuk
        </Button>
      </form>
    </AuthLayout>
  );
}
