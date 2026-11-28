'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { bookingsApi } from '@/lib/api/bookings';

export function useBookings(params?: Record<string, string | number | undefined>) {
  return useQuery({
    queryKey: ['bookings', params],
    queryFn: async () => {
      const res = await bookingsApi.list(params);
      return res.data;
    },
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: ['bookings', id],
    queryFn: async () => {
      const res = await bookingsApi.get(id);
      return res.data.data;
    },
    enabled: !!id,
  });
}

export function useMyBookings(status?: string, page: number = 1, search?: string, perPage?: number) {
  return useQuery({
    queryKey: ['my-bookings', status, page, search, perPage],
    queryFn: async () => {
      const res = await bookingsApi.myBookings(status, page, search, perPage);
      return res.data;
    },
  });
}

export function usePendingBookings(enabled: boolean = true, page: number = 1) {
  return useQuery({
    queryKey: ['pending-bookings', page],
    queryFn: async () => {
      const res = await bookingsApi.pending(page);
      return res.data;
    },
    refetchInterval: 300_000,
    enabled,
  });
}

export function useCalendarEvents(start: string, end: string, roomId?: string) {
  return useQuery({
    queryKey: ['calendar-events', start, end, roomId],
    queryFn: async () => {
      const res = await bookingsApi.calendar(start, end, roomId);
      return res.data.data;
    },
    enabled: !!start && !!end,
  });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof bookingsApi.create>[0]) => bookingsApi.create(data),
    onSuccess: () => {
      toast.success('Booking berhasil dibuat');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal membuat booking');
    },
  });
}

export function useCreateManualBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof bookingsApi.createManual>[0]) => bookingsApi.createManual(data),
    onSuccess: () => {
      toast.success('Booking manual berhasil ditambahkan');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menambahkan booking manual');
    },
  });
}

export function usePreviewRecurringBooking() {
  return useMutation({
    mutationFn: (data: Parameters<typeof bookingsApi.previewRecurring>[0]) => bookingsApi.previewRecurring(data),
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal memeriksa jadwal rutin');
    },
  });
}

export function useCreateRecurringBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof bookingsApi.createRecurring>[0]) => bookingsApi.createRecurring(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal mengajukan booking rutin');
    },
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id),
    onSuccess: () => {
      toast.success('Booking berhasil dibatalkan');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal membatalkan booking');
    },
  });
}

export function useApproveBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) => bookingsApi.approve(id, notes),
    onSuccess: () => {
      toast.success('Booking berhasil disetujui');
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menyetujui booking');
    },
  });
}

export function useRejectBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => bookingsApi.reject(id, reason),
    onSuccess: () => {
      toast.success('Booking berhasil ditolak');
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menolak booking');
    },
  });
}

export function useStartReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bookingsApi.startReview(id),
    onSuccess: () => {
      toast.success('Review dimulai');
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal memulai review');
    },
  });
}

export function useUpdateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof bookingsApi.update>[1] }) =>
      bookingsApi.update(id, data),
    onSuccess: () => {
      toast.success('Booking berhasil diperbarui');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal memperbarui booking');
    },
  });
}

export function useAdminUpdateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof bookingsApi.adminUpdate>[1] }) => bookingsApi.adminUpdate(id, data),
    onSuccess: () => {
      toast.success('Booking berhasil diperbarui');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => toast.error(err.message || 'Gagal memperbarui booking'),
  });
}

export function useUpdateRecurringDate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, oldDate, newDate }: { id: string; oldDate: string; newDate: string }) =>
      bookingsApi.updateRecurringDate(id, oldDate, newDate),
    onSuccess: () => {
      toast.success('Tanggal booking rutin berhasil diubah');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal mengubah tanggal booking rutin');
    },
  });
}

export function useDeleteRecurringDate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      bookingsApi.deleteRecurringDate(id, date),
    onSuccess: () => {
      toast.success('Tanggal booking rutin berhasil dihapus');
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      qc.invalidateQueries({ queryKey: ['pending-bookings'] });
      qc.invalidateQueries({ queryKey: ['calendar-events'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menghapus tanggal booking rutin');
    },
  });
}
