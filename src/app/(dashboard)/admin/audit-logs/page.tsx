'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditLogsApi } from '@/lib/api/reports';
import { Card, CardContent } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { DatePicker } from '@/components/ui/date-picker';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { formatDate, formatTime } from '@/lib/utils';
import { XCircle } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';

interface AuditLog {
  id: string;
  user_id: string;
  user?: { id: string; name: string; email: string };
  action: string;
  entity_type: string;
  entity_id: string;
  description: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

const actionOptions = [
  { value: '', label: 'Semua Aksi' },
  { value: 'created', label: 'Created' },
  { value: 'updated', label: 'Updated' },
  { value: 'deleted', label: 'Deleted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
];

const entityOptions = [
  { value: '', label: 'Semua Tipe' },
  { value: 'booking', label: 'Booking' },
  { value: 'room', label: 'Room' },
  { value: 'user', label: 'User' },
  { value: 'room_category', label: 'Room Category' },
  { value: 'room_facility', label: 'Room Facility' },
  { value: 'maintenance_schedule', label: 'Maintenance' },
];

const actionBadge: Record<string, 'success' | 'destructive' | 'warning' | 'info' | 'default'> = {
  created: 'success',
  updated: 'info',
  deleted: 'destructive',
  approved: 'success',
  rejected: 'destructive',
  cancelled: 'warning',
};

export default function AdminAuditLogsPage() {
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit-logs', action, entityType, startDate, endDate, page],
    queryFn: async () => {
      const params: Record<string, string | number | undefined> = { page };
      if (action) params.action = action;
      if (entityType) params.entity_type = entityType;
      if (startDate) params.start_date = format(startDate, 'yyyy-MM-dd');
      if (endDate) params.end_date = format(endDate, 'yyyy-MM-dd');
      const res = await auditLogsApi.list(params);
      return { logs: res.data.data as AuditLog[], meta: res.data.meta };
    },
  });

  const logs = data?.logs ?? [];

  return (
    <div className="space-y-6">
      <PageHeader context="Administrasi sistem" title="Jejak audit" description="Telusuri perubahan data berdasarkan pelaku, tindakan, objek, dan waktu." />

      <Card>
        <CardContent className="p-4 sm:p-5 sm:pt-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <Select label="Tindakan" value={action} onChange={(e) => setAction(e.target.value)}>
              {actionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Select>
            <Select label="Jenis data" value={entityType} onChange={(e) => setEntityType(e.target.value)}>
              {entityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Select>
            <DatePicker label="Dari tanggal" value={startDate} onChange={setStartDate} fromDate={undefined} />
            <DatePicker label="Sampai tanggal" value={endDate} onChange={setEndDate} fromDate={undefined} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead className="hidden md:table-cell">Tipe Entity</TableHead>
                <TableHead>Deskripsi</TableHead>
                <TableHead>Waktu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Memuat...</TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8">
                    <div className="flex flex-col items-center gap-3 text-center">
                      <XCircle className="w-8 h-8 text-destructive" />
                      <p className="text-muted-foreground">Gagal memuat audit log</p>
                      <Button variant="outline" size="sm" onClick={() => refetch()}>Muat Ulang</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Tidak ada audit logs</TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">{log.user?.name || log.user_id}</TableCell>
                    <TableCell>
                      <Badge variant={actionBadge[log.action] || 'default'}>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="text-sm text-muted-foreground">{log.entity_type.replace(/_/g, ' ')}</span>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{log.description || '-'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(log.created_at)}, {formatTime(log.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {data?.meta && data.meta.last_page > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-muted-foreground">
            Halaman {data.meta.current_page} dari {data.meta.last_page} ({data.meta.total} log)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.meta.current_page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Sebelumnya
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.meta.current_page >= data.meta.last_page}
              onClick={() => setPage((p) => Math.min(data.meta!.last_page, p + 1))}
            >
              Selanjutnya
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
