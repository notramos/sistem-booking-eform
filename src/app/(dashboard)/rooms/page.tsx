'use client';

import { useState } from 'react';
import { useRooms, useRoomCategories } from '@/hooks/useRooms';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { PageHeader } from '@/components/layout/PageHeader';
import Link from 'next/link';
import { Search, MapPin, Users, Building2 } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { getRoomDisplayName } from '@/lib/utils';

export default function RoomsPage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [capacity, setCapacity] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const { data: categories } = useRoomCategories();
  // per_page 100 = batas maksimum backend; default backend cuma 12 sehingga
  // sebagian ruangan sebelumnya tidak pernah muncul di halaman ini.
  const { data: roomsData, isLoading, isError, refetch } = useRooms({
    search: debouncedSearch || undefined,
    category_id: categoryId || undefined,
    capacity: capacity || undefined,
    per_page: 100,
    page,
  });

  const totalRooms = roomsData?.meta?.total;

  // Filter berubah → kembali ke halaman pertama, supaya hasil filter tidak
  // "kosong" hanya karena masih menyisa di halaman lanjutan hasil sebelumnya.
  const resetToFirstPage = () => setPage(1);

  return (
    <div className="space-y-6">
      <PageHeader
        context="Peminjaman ruangan"
        title="Temukan ruangan yang sesuai"
        description={totalRooms != null
          ? `${totalRooms} ruangan tersedia untuk ditelusuri berdasarkan kebutuhan dan kapasitas.`
          : 'Cari dan lihat ketersediaan ruangan gereja'}
      />

      <Card>
        <CardHeader className="pb-3 sm:pb-3"><CardTitle className="text-base">Cari dan filter ruangan</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0 sm:p-5 sm:pt-0">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:items-end">
            <div className="min-w-0 space-y-1.5">
              <label htmlFor="room-search" className="text-sm font-semibold">Nama ruangan</label>
              <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                id="room-search"
                type="search"
                placeholder="Cari ruangan..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); resetToFirstPage(); }}
                className="pl-10"
              />
              </div>
            </div>
            <Select label="Kategori" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); resetToFirstPage(); }}>
              <option value="">Semua Kategori</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </Select>
            <Select label="Kapasitas minimal" value={capacity} onChange={(e) => { setCapacity(e.target.value); resetToFirstPage(); }}>
              <option value="">Semua Kapasitas</option>
              <option value="10">10+ orang</option>
              <option value="20">20+ orang</option>
              <option value="50">50+ orang</option>
              <option value="100">100+ orang</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Memuat daftar ruangan">
          {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-48 rounded-lg" />)}
        </div>
      ) : isError ? (
        <ErrorState
          title="Gagal Memuat Ruangan"
          message="Terjadi kesalahan saat memuat data ruangan. Silakan coba lagi."
          onRetry={refetch}
        />
      ) : roomsData?.data?.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Ruangan tidak ditemukan"
          description="Coba ubah nama, kategori, atau kapasitas yang dipilih."
          action={{ label: 'Reset filter', onClick: () => { setSearch(''); setCategoryId(''); setCapacity(''); resetToFirstPage(); } }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roomsData?.data?.map((room) => (
            <Link key={room.id} href={`/rooms/${room.id}`}>
              <Card className="h-full cursor-pointer transition-colors hover:border-primary/50">
                <CardContent className="p-5">
                  <div className="mb-3">
                    <h3 className="font-semibold text-foreground">{getRoomDisplayName(room)}</h3>
                    <p className="text-xs text-muted-foreground">
                      {room.name}{room.category?.name ? ` · ${room.category.name}` : ''}
                    </p>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {room.description || 'Tidak ada deskripsi'}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {room.capacity} orang
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {room.building || '-'} {room.floor ? `Lt.${room.floor}` : ''}
                    </span>
                  </div>

                  {room.facilities && room.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {room.facilities.slice(0, 4).map((fac) => (
                        <span
                          key={fac.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary text-secondary-foreground rounded text-xs"
                        >
                          {fac.name}
                        </span>
                      ))}
                      {room.facilities.length > 4 && (
                        <span className="text-xs text-muted-foreground">+{room.facilities.length - 4} lainnya</span>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pengaman bila ruangan suatu saat melebihi 100 (batas maksimum per_page
          backend) — otomatis tersembunyi selama masih muat dalam satu halaman. */}
      <Pagination meta={roomsData?.meta} onPageChange={setPage} itemLabel="ruangan" />
    </div>
  );
}
