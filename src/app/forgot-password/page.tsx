'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authApi } from '@/lib/api/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await authApi.forgotPassword(email);
      setSuccess('Link reset password telah dikirim. Silakan periksa kotak masuk dan folder spam Anda.');
    } catch (requestError: unknown) {
      const response = requestError as { message?: string };
      setError(response?.message || 'Link reset belum dapat dikirim. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Lupa password?"
      description="Masukkan email yang terdaftar. Kami akan mengirimkan tautan untuk membuat password baru."
      footer={(
        <Link href="/login" className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden />
          Kembali ke halaman masuk
        </Link>
      )}
    >
      {success ? (
        <div className="rounded-lg border border-success/25 bg-success/8 p-5" role="status">
          <div className="flex gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
            <div>
              <h2 className="font-semibold text-foreground">Periksa email Anda</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{success}</p>
            </div>
          </div>
          <Button type="button" variant="outline" className="mt-5 w-full" onClick={() => setSuccess('')}>
            Kirim ulang ke email lain
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && (
            <div className="rounded-md border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive" role="alert">
              {error}
            </div>
          )}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Button type="submit" loading={loading} size="lg" className="w-full">
            {!loading && <Mail aria-hidden />}
            Kirim link reset
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
