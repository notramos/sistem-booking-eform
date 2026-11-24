'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, LockKeyhole } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { authApi } from '@/lib/api/auth';

function InvalidResetLink() {
  return (
    <AuthLayout
      title="Tautan tidak dapat digunakan"
      description="Tautan reset password tidak lengkap atau sudah kedaluwarsa. Minta tautan baru untuk melanjutkan."
    >
      <div className="rounded-lg border border-warning/30 bg-warning/8 p-5" role="alert">
        <AlertCircle className="h-6 w-6 text-warning-foreground" aria-hidden />
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Demi keamanan akun, setiap tautan reset hanya dapat digunakan dalam waktu terbatas.
        </p>
      </div>
      <Button asChild size="lg" className="mt-5 w-full">
        <Link href="/forgot-password">Minta link reset baru</Link>
      </Button>
      <Button asChild variant="ghost" className="mt-2 w-full">
        <Link href="/login"><ArrowLeft aria-hidden /> Kembali ke halaman masuk</Link>
      </Button>
    </AuthLayout>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmationError, setConfirmationError] = useState('');

  if (!token || !email) return <InvalidResetLink />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setConfirmationError('');

    if (password.length < 8) {
      setError('Password baru minimal 8 karakter.');
      return;
    }
    if (password !== passwordConfirmation) {
      setConfirmationError('Konfirmasi password belum sama.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(token, email, password, passwordConfirmation);
      router.push('/login');
    } catch (requestError: unknown) {
      const response = requestError as { message?: string };
      setError(response?.message || 'Password belum dapat diubah. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Buat password baru"
      description={`Password baru akan digunakan untuk akun ${email}. Gunakan minimal 8 karakter.`}
      footer={<Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Batalkan dan kembali masuk</Link>}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-md border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive" role="alert">
            {error}
          </div>
        )}
        <Input label="Password baru" type="password" autoComplete="new-password" placeholder="Minimal 8 karakter" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <Input label="Konfirmasi password" type="password" autoComplete="new-password" placeholder="Ulangi password baru" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} error={confirmationError} required />
        <Button type="submit" loading={loading} size="lg" className="w-full">
          {!loading && <LockKeyhole aria-hidden />}
          Simpan password baru
        </Button>
      </form>
    </AuthLayout>
  );
}

function ResetPageSkeleton() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg space-y-5" role="status" aria-label="Memuat halaman reset password">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<ResetPageSkeleton />}><ResetPasswordForm /></Suspense>;
}
