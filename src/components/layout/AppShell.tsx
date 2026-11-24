'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { PwaInstallBanner } from '@/components/layout/PwaInstallBanner';
import { LogoutOverlay } from '@/components/layout/LogoutOverlay';
import { Skeleton } from '@/components/ui/skeleton';
import { TataTertibDialog } from '@/components/ui/tata-tertib-dialog';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { TATA_TERTIB_STORAGE_KEY } from '@/lib/constants';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, isLoggingOut } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showTataTertib, setShowTataTertib] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    // localStorage cuma bisa dibaca di client setelah mount (tak ada di server untuk SSR) —
    // pola baca-sekali ini disengaja, bukan sinkronisasi state yang berulang.
    if (!loading && user && typeof window !== 'undefined') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowTataTertib(!window.localStorage.getItem(TATA_TERTIB_STORAGE_KEY));
    }
  }, [loading, user]);

  // Sudah pasti tidak ada sesi (bukan sedang loading) — akan redirect ke /login,
  // jangan sempat menampilkan shell dashboard sebelum pindah halaman.
  if (!loading && !user) return null;

  return (
    <div className="min-h-screen bg-background lg:flex">
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform focus:translate-y-0"
      >
        Lewati ke konten utama
      </a>
      {isLoggingOut && <LogoutOverlay />}
      <TataTertibDialog open={showTataTertib} onAccepted={() => setShowTataTertib(false)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1">
        <Header menuOpen={sidebarOpen} onMenuClick={() => setSidebarOpen(true)} />
        <PwaInstallBanner />
        <main id="main-content" className="mx-auto w-full min-w-0 max-w-[100rem] p-4 sm:p-6 lg:p-8" tabIndex={-1}>
          {loading ? (
            <div className="space-y-6" role="status" aria-busy="true" aria-label="Memuat halaman">
              <div className="space-y-2">
                <Skeleton className="h-8 w-52" />
                <Skeleton className="h-4 w-full max-w-md" />
              </div>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-72 w-full" />
            </div>
          ) : children}
        </main>
      </div>
    </div>
  );
}
