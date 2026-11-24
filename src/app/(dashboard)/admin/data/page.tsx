'use client';

import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { AllBookingsTable } from '@/components/admin/AllBookingsTable';
import { AllServicesTable } from '@/components/admin/AllServicesTable';
import { PageHeader } from '@/components/layout/PageHeader';

export default function AdminDataPage() {
  const [tab, setTab] = useState<'bookings' | 'services'>('bookings');

  return (
    <div className="space-y-6">
      <PageHeader context="Operasional" title="Data booking dan pelayanan" description="Telusuri seluruh riwayat booking ruangan dan permohonan pelayanan umat." />

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="bookings">Booking Ruangan</TabsTrigger>
          <TabsTrigger value="services">Pelayanan Umat</TabsTrigger>
        </TabsList>
        <TabsContent value="bookings">
          <AllBookingsTable />
        </TabsContent>
        <TabsContent value="services">
          <AllServicesTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
