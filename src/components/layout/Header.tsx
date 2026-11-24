'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, CheckCheck, ChevronDown, LogOut, Menu, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '@/hooks/useNotifications';
import {
  getNotificationDescription,
  getNotificationHref,
  getNotificationMeta,
  getNotificationTitle,
} from '@/lib/notifications';
import { getPageContext } from '@/lib/navigation';
import { formatRelativeTime, getInitials, getRoleLabel } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PushNotificationSettings } from '@/components/notifications/PushNotificationSettings';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  menuOpen?: boolean;
  onMenuClick?: () => void;
}

export function Header({ menuOpen = false, onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const page = getPageContext(pathname);
  const { data: unreadData } = useUnreadNotificationCount();
  const { data: recentData } = useNotifications({ per_page: 5 });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const recentNotifications = recentData?.data ?? [];
  const unreadCount = unreadData?.unread_count ?? 0;

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b bg-card">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Buka menu navigasi"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <div className="min-w-0">
            <p className="hidden text-xs font-medium text-muted-foreground sm:block">{page.section}</p>
            <p className="truncate text-sm font-semibold text-foreground sm:text-base">{page.title}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="mr-1 hidden items-center gap-2 border-r pr-3 md:flex">
            <span className="max-w-36 truncate text-sm text-muted-foreground">
              Halo, <span className="font-semibold text-foreground">{user?.name?.split(' ')[0] || 'User'}</span>
            </span>
            {user?.roles?.[0]?.name && (
              <Badge variant="secondary" className="shrink-0 font-medium">
                {getRoleLabel(user.roles[0].name)}
              </Badge>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : 'Notifikasi'}
                className="relative flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Bell className="h-5 w-5" aria-hidden />
                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="fixed left-2 right-2 top-16 z-50 mt-0 w-auto max-h-[calc(100dvh-4.5rem)] overflow-hidden p-0 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96"
            >
              <div className="flex items-start justify-between gap-3 border-b bg-muted/35 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">Notifikasi</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Pembaruan terbaru akun Anda</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead.mutate()}
                    disabled={markAllRead.isPending}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/8 disabled:opacity-50"
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden />
                    Tandai dibaca
                  </button>
                )}
              </div>
              <PushNotificationSettings />
              <div className="max-h-80 overflow-y-auto">
                {recentNotifications.length === 0 ? (
                  <div className="px-6 py-9 text-center" role="status">
                    <p className="text-sm font-medium text-foreground">Belum ada notifikasi</p>
                    <p className="mt-1 text-xs text-muted-foreground">Pembaruan pengajuan akan muncul di sini.</p>
                  </div>
                ) : (
                  recentNotifications.map((notification) => {
                    const meta = getNotificationMeta(notification);
                    const Icon = meta.icon;
                    const href = getNotificationHref(notification) ?? '/notifications';
                    return (
                      <Link
                        key={notification.id}
                        href={href}
                        onClick={() => !notification.read_at && markRead.mutate(notification.id)}
                        className={`block border-b border-border/65 px-4 py-3 transition-colors hover:bg-accent ${!notification.read_at ? 'bg-primary/[0.035]' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${meta.bg}`}>
                            <Icon className={`h-4 w-4 ${meta.tone}`} aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-foreground">{getNotificationTitle(notification)}</span>
                            {getNotificationDescription(notification) && (
                              <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                                {getNotificationDescription(notification)}
                              </span>
                            )}
                            <span className="mt-1 block text-[11px] text-muted-foreground">
                              {formatRelativeTime(notification.created_at)}
                            </span>
                          </span>
                          {!notification.read_at && (
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Belum dibaca" />
                          )}
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
              <Link href="/notifications" className="block border-t px-4 py-3 text-center text-sm font-semibold text-primary hover:bg-accent">
                Buka halaman notifikasi
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Buka menu akun"
                className="flex min-h-10 items-center gap-1.5 rounded-md p-1 transition-colors hover:bg-accent"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
                    {getInitials(user?.name || 'U')}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>
                <div className="space-y-1">
                  <p className="text-sm font-semibold leading-none">{user?.name}</p>
                  <p className="break-all text-xs font-normal leading-snug text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/profile">
                <DropdownMenuItem>
                  <UserIcon className="h-4 w-4" aria-hidden /> Profil Saya
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                <LogOut className="h-4 w-4" aria-hidden /> Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
