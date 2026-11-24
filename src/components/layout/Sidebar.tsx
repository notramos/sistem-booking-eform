'use client';

import { useState, type ComponentType } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Database,
  DoorOpen,
  Home,
  Heart,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent } from '@/components/ui/sheet';

const ALL_ROLES = ['umat', 'ketua_lingkungan', 'sekretariat', 'p2', 'pastor', 'it_admin'];
const FULL_ACCESS_ROLES = ['p2', 'pastor', 'it_admin'];

interface NavigationItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  roles: string[];
}

interface NavigationSection {
  label: string;
  items: NavigationItem[];
}

const navigationSections: NavigationSection[] = [
  {
    label: 'Layanan',
    items: [
      { href: '/dashboard', label: 'Beranda', icon: Home, roles: ALL_ROLES },
      { href: '/layanan-umat', label: 'Pelayanan Umat', icon: Heart, roles: ALL_ROLES },
      { href: '/booking/calendar', label: 'Peminjaman Ruangan', icon: CalendarDays, roles: ALL_ROLES },
      { href: '/my-bookings', label: 'Booking Saya', icon: BookOpen, roles: ALL_ROLES },
      { href: '/rooms', label: 'Daftar Ruangan', icon: DoorOpen, roles: ALL_ROLES },
      { href: '/notifications', label: 'Notifikasi', icon: Bell, roles: ALL_ROLES },
    ],
  },
  {
    label: 'Operasional',
    items: [
      { href: '/approvals', label: 'Persetujuan', icon: CheckSquare, roles: ['sekretariat', ...FULL_ACCESS_ROLES] },
      { href: '/admin/data', label: 'Data Pengajuan', icon: Database, roles: ['sekretariat', ...FULL_ACCESS_ROLES] },
      { href: '/admin/reports', label: 'Laporan', icon: BarChart3, roles: ['sekretariat', ...FULL_ACCESS_ROLES] },
    ],
  },
  {
    label: 'Administrasi',
    items: [
      { href: '/admin/users', label: 'Kelola Pengguna', icon: Users, roles: ['it_admin'] },
      { href: '/admin/rooms', label: 'Kelola Ruangan', icon: Building2, roles: FULL_ACCESS_ROLES },
      { href: '/admin/categories', label: 'Master Data', icon: Settings, roles: FULL_ACCESS_ROLES },
      { href: '/admin/maintenance', label: 'Jadwal Maintenance', icon: ClipboardList, roles: FULL_ACCESS_ROLES },
      { href: '/admin/audit-logs', label: 'Audit Log', icon: Shield, roles: FULL_ACCESS_ROLES },
    ],
  },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { hasAnyRole } = useAuth();
  const [logoError, setLogoError] = useState(false);
  const sections = navigationSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasAnyRole(item.roles)),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex min-h-20 items-center justify-between border-b border-sidebar-border px-4">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-3" onClick={onNavigate}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 ring-1 ring-white/15">
            {logoError ? (
              <span className="text-lg font-bold text-primary">A</span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/img/albertus-logo.png"
                alt="Logo Paroki Santo Albertus Agung"
                className="h-full w-full object-contain"
                onError={() => setLogoError(true)}
              />
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-bold leading-tight">AlbertusKU</span>
            <span className="mt-0.5 block truncate text-[11px] leading-tight text-sidebar-foreground/55">
              Paroki Santo Albertus Agung
            </span>
          </span>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="flex h-10 w-10 items-center justify-center rounded-md text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav aria-label="Navigasi utama" className="space-y-5">
          {sections.map((section) => (
            <section key={section.label} aria-labelledby={`nav-${section.label.toLowerCase()}`}>
              <h2
                id={`nav-${section.label.toLowerCase()}`}
                className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/45"
              >
                {section.label}
              </h2>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                        active
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground ring-1 ring-inset ring-white/10'
                          : 'text-sidebar-foreground/78 hover:bg-white/6 hover:text-sidebar-foreground',
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border px-4 py-3">
        <p className="text-center text-[11px] text-sidebar-foreground/40">AlbertusKU v1.0</p>
      </div>
    </div>
  );
}

export function Sidebar({ open = false, onClose }: SidebarProps) {
  return (
    <>
      <aside className="sticky top-0 z-40 hidden h-screen w-72 min-w-0 shrink-0 lg:col-start-1 lg:row-start-1 lg:flex">
        <SidebarContent />
      </aside>

      <div className="lg:hidden">
        <Sheet open={open} onOpenChange={(next) => !next && onClose?.()} side="left" label="Menu navigasi utama">
          <SheetContent className="gap-0 overflow-hidden p-0">
            <SidebarContent onNavigate={onClose} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
