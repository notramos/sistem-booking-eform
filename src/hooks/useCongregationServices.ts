'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { congregationServicesApi } from '@/lib/api/congregation-services';

export function useCongregationServices(params?: { status?: string; service_type?: string; approval_queue?: boolean; page?: number }) {
  return useQuery({
    queryKey: ['congregation-services', params],
    queryFn: async () => {
      const res = await congregationServicesApi.list(params);
      return res.data;
    },
  });
}

export function useCongregationService(id: string) {
  return useQuery({
    queryKey: ['congregation-services', id],
    queryFn: async () => {
      const res = await congregationServicesApi.get(id);
      return res.data.data;
    },
    enabled: !!id,
  });
}

export function useCreateCongregationService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof congregationServicesApi.create>[0]) =>
      congregationServicesApi.create(data),
    onSuccess: () => {
      toast.success('Permohonan pelayanan umat berhasil dikirim');
      queryClient.invalidateQueries({ queryKey: ['congregation-services'] });
      queryClient.invalidateQueries({ queryKey: ['report-intensi-misa'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal mengirim permohonan');
    },
  });
}

export function useCreateManualCongregationService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof congregationServicesApi.createManual>[0]) =>
      congregationServicesApi.createManual(data),
    onSuccess: () => {
      toast.success('Permohonan pelayanan umat berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['congregation-services'] });
      queryClient.invalidateQueries({ queryKey: ['report-intensi-misa'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menambahkan permohonan');
    },
  });
}

export function useAdminUpdateCongregationService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof congregationServicesApi.adminUpdate>[1] }) => congregationServicesApi.adminUpdate(id, data),
    onSuccess: () => {
      toast.success('Permohonan berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['congregation-services'] });
      queryClient.invalidateQueries({ queryKey: ['report-intensi-misa'] });
    },
    onError: (err: { message?: string }) => toast.error(err.message || 'Gagal memperbarui permohonan'),
  });
}

export function useDeleteCongregationService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => congregationServicesApi.remove(id),
    onSuccess: () => {
      toast.success('Permohonan berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['congregation-services'] });
      queryClient.invalidateQueries({ queryKey: ['report-intensi-misa'] });
    },
    onError: (err: { message?: string }) => toast.error(err.message || 'Gagal menghapus permohonan'),
  });
}

export function useApproveCongregationService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string; notes?: string; service_date?: string; service_time?: string; service_place?: string; priest_type?: string; priest?: string; service_end_time?: string }) =>
      congregationServicesApi.approve(id, payload),
    onSuccess: () => {
      toast.success('Permohonan berhasil disetujui');
      queryClient.invalidateQueries({ queryKey: ['congregation-services'] });
      queryClient.invalidateQueries({ queryKey: ['report-intensi-misa'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menyetujui permohonan');
    },
  });
}

export function useRejectCongregationService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      congregationServicesApi.reject(id, reason),
    onSuccess: () => {
      toast.success('Permohonan berhasil ditolak');
      queryClient.invalidateQueries({ queryKey: ['congregation-services'] });
      queryClient.invalidateQueries({ queryKey: ['report-intensi-misa'] });
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || 'Gagal menolak permohonan');
    },
  });
}
