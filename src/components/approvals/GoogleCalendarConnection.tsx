'use client';

import { useEffect, useState } from 'react';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';

export function GoogleCalendarConnection() {
  const [connected, setConnected] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient.get<{ connected: boolean }>('/google-calendar/status')
      .then((response) => setConnected(response.data.connected))
      .catch(() => setError('Status kalender belum dapat diperiksa.'));
  }, []);

  async function connect() {
    setBusy(true);
    setError('');
    try {
      const response = await apiClient.post<{ url: string }>('/google-calendar/connect');
      const target = new URL(response.data.url);
      if (target.origin !== 'https://accounts.google.com') throw new Error('Alamat Google tidak valid.');
      window.location.assign(target.href);
    } catch {
      setError('Koneksi belum dapat dimulai. Periksa konfigurasi server atau coba lagi.');
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg border bg-card p-4" aria-label="Koneksi Google Calendar">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Google Calendar Sekretariat</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {connected === null ? 'Memeriksa koneksi…' : connected ? 'Akun kalender sudah terhubung.' : 'Hubungkan akun Google Sekretariat untuk pengaturan kalender.'}
          </p>
        </div>
        <Button variant="outline" onClick={connect} disabled={busy}>
          {busy ? 'Menghubungkan…' : connected ? 'Hubungkan ulang' : 'Hubungkan Google Calendar'}
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
    </section>
  );
}
