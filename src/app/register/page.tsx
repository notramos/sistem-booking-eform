'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Check, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useWilayah } from '@/hooks/useParish';
import { useRegisterComplete, useRegisterStart, useRegisterVerify } from '@/hooks/useRegister';
import { cn } from '@/lib/utils';

const phoneSchema = z.object({
  phone: z.string().regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, 'Gunakan format nomor WhatsApp 08xxx atau +62xxx.'),
});
type PhoneForm = z.infer<typeof phoneSchema>;

const codeSchema = z.object({
  code: z.string().length(6, 'Kode verifikasi harus 6 digit').regex(/^\d+$/, 'Kode verifikasi harus berupa angka'),
});
type CodeForm = z.infer<typeof codeSchema>;

const profileSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  name: z.string().min(3, 'Nama minimal 3 karakter').max(255),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  passwordConfirmation: z.string(),
  wilayahId: z.string().optional(),
  lingkunganId: z.string().optional(),
  parish: z.string().optional(),
}).refine((data) => data.password === data.passwordConfirmation, {
  message: 'Konfirmasi password tidak cocok',
  path: ['passwordConfirmation'],
});
type ProfileForm = z.infer<typeof profileSchema>;

const RESEND_COOLDOWN_SECONDS = 30;
const STEPS = ['Nomor WhatsApp', 'Verifikasi', 'Profil'] as const;

function RegistrationProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Tahapan pendaftaran">
      {STEPS.map((label, index) => {
        const stepNumber = index + 1;
        const isComplete = stepNumber < step;
        const isCurrent = stepNumber === step;
        return (
          <li key={label} className="min-w-0" aria-current={isCurrent ? 'step' : undefined}>
            <div className={cn('mb-2 h-1 rounded-full', stepNumber <= step ? 'bg-primary' : 'bg-muted')} />
            <span className={cn('flex items-center gap-1.5 text-xs font-semibold', isCurrent ? 'text-foreground' : 'text-muted-foreground')}>
              <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]', stepNumber <= step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                {isComplete ? <Check className="h-3 w-3" aria-hidden /> : stepNumber}
              </span>
              <span className="truncate">{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function FormAlert({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="rounded-md border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive" role="alert">{message}</div>;
}

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { data: wilayahList } = useWilayah();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const registerStart = useRegisterStart();
  const registerVerify = useRegisterVerify();
  const registerComplete = useRegisterComplete();
  const phoneForm = useForm<PhoneForm>({ resolver: zodResolver(phoneSchema) });
  const codeForm = useForm<CodeForm>({ resolver: zodResolver(codeSchema) });
  const profileForm = useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });
  const watchedWilayahId = useWatch({ control: profileForm.control, name: 'wilayahId' });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const lingkunganOptions = useMemo(() => {
    const wilayah = wilayahList?.find((item) => item.id === watchedWilayahId);
    return (wilayah?.lingkungan ?? []).map((item) => ({
      id: item.id,
      label: item.area && item.area !== wilayah?.name ? `${item.name} - ${item.area}` : item.name,
    }));
  }, [wilayahList, watchedWilayahId]);

  const onSubmitPhone = async (data: PhoneForm) => {
    try {
      await registerStart.mutateAsync(data.phone);
      setPhone(data.phone);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setStep(2);
    } catch (requestError: unknown) {
      const response = requestError as { message?: string };
      phoneForm.setError('root', { message: response?.message || 'Kode verifikasi belum dapat dikirim.' });
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      await registerStart.mutateAsync(phone);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      // Hook menampilkan pesan kegagalan dari API.
    }
  };

  const onSubmitCode = async (data: CodeForm) => {
    try {
      const response = await registerVerify.mutateAsync({ phone, code: data.code });
      setVerificationToken(response.data.data.verification_token);
      setStep(3);
    } catch (requestError: unknown) {
      const response = requestError as { message?: string };
      codeForm.setError('root', { message: response?.message || 'Kode verifikasi tidak sesuai.' });
    }
  };

  const onSubmitProfile = async (data: ProfileForm) => {
    try {
      await registerComplete.mutateAsync({
        phone,
        verification_token: verificationToken,
        email: data.email,
        name: data.name,
        password: data.password,
        password_confirmation: data.passwordConfirmation,
        wilayah_id: data.wilayahId || undefined,
        lingkungan_id: data.lingkunganId || undefined,
        parish: data.parish || undefined,
      });
      await refreshUser();
      router.push('/dashboard');
    } catch (requestError: unknown) {
      const response = requestError as { message?: string };
      profileForm.setError('root', { message: response?.message || 'Pendaftaran belum dapat diselesaikan.' });
    }
  };

  const title = step === 1 ? 'Buat akun AlbertusKU' : step === 2 ? 'Verifikasi WhatsApp' : 'Lengkapi profil';
  const description = step === 1
    ? 'Mulai dengan nomor WhatsApp aktif untuk menerima kode verifikasi.'
    : step === 2
      ? `Masukkan kode 6 digit yang dikirim ke ${phone}.`
      : 'Lengkapi identitas akun dan data keanggotaan paroki Anda.';

  return (
    <AuthLayout
      title={title}
      description={description}
      sideTitle="Satu akun untuk pelayanan paroki."
      sideDescription="Daftar dengan nomor WhatsApp, verifikasi akun, lalu akses peminjaman ruangan dan pelayanan umat."
      footer={<>Sudah punya akun? <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">Masuk</Link></>}
    >
      <RegistrationProgress step={step} />

      {step === 1 && (
        <form onSubmit={phoneForm.handleSubmit(onSubmitPhone)} className="space-y-5" noValidate>
          <FormAlert message={phoneForm.formState.errors.root?.message} />
          <Input label="Nomor WhatsApp" type="tel" inputMode="tel" autoComplete="tel" placeholder="08xxxxxxxxxx" error={phoneForm.formState.errors.phone?.message} {...phoneForm.register('phone')} />
          <Button type="submit" loading={registerStart.isPending} size="lg" className="w-full">Kirim kode verifikasi</Button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={codeForm.handleSubmit(onSubmitCode)} className="space-y-5" noValidate>
          <FormAlert message={codeForm.formState.errors.root?.message} />
          <Input label="Kode verifikasi" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" error={codeForm.formState.errors.code?.message} {...codeForm.register('code')} />
          <Button type="submit" loading={registerVerify.isPending} size="lg" className="w-full">Verifikasi nomor</Button>
          <div className="grid gap-1 text-sm">
            <button type="button" onClick={handleResend} disabled={resendCooldown > 0 || registerStart.isPending} className="min-h-10 rounded-md font-semibold text-primary hover:bg-accent disabled:cursor-not-allowed disabled:text-muted-foreground">
              {resendCooldown > 0 ? `Kirim ulang dalam ${resendCooldown} detik` : 'Kirim ulang kode'}
            </button>
            <button type="button" onClick={() => setStep(1)} className="flex min-h-10 items-center justify-center gap-2 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
              <ArrowLeft aria-hidden /> Ganti nomor WhatsApp
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={profileForm.handleSubmit(onSubmitProfile)} className="space-y-5" noValidate>
          <FormAlert message={profileForm.formState.errors.root?.message} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Email" type="email" autoComplete="email" placeholder="nama@email.com" error={profileForm.formState.errors.email?.message} {...profileForm.register('email')} />
            <Input label="Nama lengkap" autoComplete="name" placeholder="Nama Anda" error={profileForm.formState.errors.name?.message} {...profileForm.register('name')} />
          </div>
          <div className="relative">
            <Input label="Password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Minimal 8 karakter" className="pr-12" error={profileForm.formState.errors.password?.message} {...profileForm.register('password')} />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-1.5 top-7 flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={showPassword}>
              {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
            </button>
          </div>
          <Input label="Konfirmasi password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Ulangi password" error={profileForm.formState.errors.passwordConfirmation?.message} {...profileForm.register('passwordConfirmation')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Select label="Wilayah" error={profileForm.formState.errors.wilayahId?.message} {...profileForm.register('wilayahId')} onChange={(event) => { profileForm.setValue('wilayahId', event.target.value); profileForm.setValue('lingkunganId', ''); }}>
              <option value="">Pilih wilayah</option>
              {(wilayahList ?? []).map((wilayah) => <option key={wilayah.id} value={wilayah.id}>{wilayah.name}</option>)}
            </Select>
            <Select label="Lingkungan" error={profileForm.formState.errors.lingkunganId?.message} {...profileForm.register('lingkunganId')} disabled={!watchedWilayahId}>
              <option value="">{watchedWilayahId ? 'Pilih lingkungan' : 'Pilih wilayah dahulu'}</option>
              {lingkunganOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </Select>
          </div>
          <Input label="Paroki (opsional)" placeholder="Contoh: Paroki Santo Albertus Agung" error={profileForm.formState.errors.parish?.message} {...profileForm.register('parish')} />
          <Button type="submit" loading={registerComplete.isPending} size="lg" className="w-full">Selesaikan pendaftaran</Button>
        </form>
      )}
    </AuthLayout>
  );
}
