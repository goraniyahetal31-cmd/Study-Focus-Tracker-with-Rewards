'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, LayoutDashboard, Clock, Gift, BarChart2, LogOut, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/sessions', label: 'Sessions', icon: Clock },
  { href: '/rewards', label: 'Rewards', icon: Gift },
  { href: '/stats', label: 'Statistics', icon: BarChart2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { mutate: logout, isPending } = useLogout();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-[var(--border)] bg-[var(--card)]">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-[var(--border)]">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)]">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <span className="font-bold text-[var(--foreground)]">Focus Tracker</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-[var(--border)] p-3 space-y-1">
        {/* Points badge */}
        <div className="flex items-center justify-between rounded-lg bg-[var(--secondary)] px-3 py-2">
          <span className="text-xs text-[var(--muted-foreground)]">Points</span>
          <span className="text-sm font-bold text-yellow-400">{user?.total_points ?? 0} ⭐</span>
        </div>

        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)]/20 shrink-0">
            <User className="h-4 w-4 text-[var(--primary)]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--foreground)]">{user?.name}</p>
            <p className="truncate text-xs text-[var(--muted-foreground)]">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={() => logout()}
          disabled={isPending}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-[var(--muted-foreground)] hover:bg-red-500/10 hover:text-red-400 transition-colors disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
