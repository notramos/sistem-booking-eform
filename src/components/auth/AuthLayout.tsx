import type { ReactNode } from 'react';
import Image from 'next/image';

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  sideTitle?: string;
  sideDescription?: string;
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
  sideTitle = 'Pelayanan paroki dalam satu tempat.',
  sideDescription = 'Ajukan peminjaman ruangan, akses pelayanan umat, dan pantau prosesnya dengan jelas.',
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(24rem,0.9fr)_minmax(32rem,1.1fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-sidebar lg:block" aria-label="Tentang AlbertusKU">
        <Image
          src="/img/altar-bg.jpg"
          alt="Interior Gereja Santo Albertus Agung"
          fill
          priority
          sizes="45vw"
          className="object-cover opacity-35 saturate-[0.7]"
        />
        <div className="absolute inset-0 bg-sidebar/70" />
        <div className="absolute inset-y-0 left-0 w-1 bg-gold" aria-hidden />
        <div className="relative flex h-full min-h-screen flex-col justify-between p-10 text-sidebar-foreground xl:p-14">
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-white p-1.5">
              <Image src="/img/albertus-logo.png" alt="Logo AlbertusKU" width={48} height={48} className="h-full w-full object-contain" />
            </span>
            <span>
              <span className="block text-xl font-bold">AlbertusKU</span>
              <span className="block text-sm text-sidebar-foreground/65">Paroki Santo Albertus Agung</span>
            </span>
          </div>

          <div className="max-w-lg">
            <span className="mb-5 block h-1 w-12 bg-gold" aria-hidden />
            <p className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">{sideTitle}</p>
            <p className="mt-5 max-w-md text-base leading-relaxed text-sidebar-foreground/75">{sideDescription}</p>
          </div>

          <p className="text-xs text-sidebar-foreground/45">
            &copy; {new Date().getFullYear()} Paroki Santo Albertus Agung
          </p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-border">
              <Image src="/img/albertus-logo.png" alt="Logo AlbertusKU" width={40} height={40} className="h-full w-full object-contain" />
            </span>
            <span>
              <span className="block font-bold text-foreground">AlbertusKU</span>
              <span className="block text-xs text-muted-foreground">Paroki Santo Albertus Agung</span>
            </span>
          </div>

          <div className="mb-7">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
          </div>

          {children}

          {footer && <div className="mt-7 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </section>
    </main>
  );
}
