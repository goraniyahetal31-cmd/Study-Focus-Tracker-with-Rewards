'use client';

import { useStats } from '@/hooks/useStats';
import { useAuthStore } from '@/store/authStore';
import { Timer } from '@/components/timer/Timer';
import { Flame, Clock, Star, Zap, Loader2 } from 'lucide-react';
import { formatMinutes } from '@/lib/utils';
import { cn } from '@/lib/utils';

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-[var(--muted-foreground)]">{label}</span>
        <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: stats, isLoading } = useStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          {user?.current_streak_days
            ? `You're on a ${user.current_streak_days}-day streak! Keep it up.`
            : 'Start a session to build your streak.'}
        </p>
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Loading stats...</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Today"
            value={stats ? formatMinutes(stats.today_minutes) : '0m'}
            icon={Clock}
            color="bg-blue-500"
          />
          <StatCard
            label="This week"
            value={stats ? formatMinutes(stats.week_minutes) : '0m'}
            icon={Zap}
            color="bg-purple-500"
          />
          <StatCard
            label="Streak"
            value={`${stats?.streak_days ?? 0} days`}
            icon={Flame}
            color="bg-orange-500"
          />
          <StatCard
            label="Points"
            value={user?.total_points ?? 0}
            icon={Star}
            color="bg-yellow-500"
          />
        </div>
      )}

      {/* Timer + recent sessions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Timer */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Timer
          </h2>
          <Timer />
        </div>

        {/* Top topics */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Top Topics
          </h2>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] divide-y divide-[var(--border)]">
            {stats?.top_topics.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-[var(--muted-foreground)]">
                No completed sessions yet.
              </div>
            )}
            {stats?.top_topics.map((t) => (
              <div key={t.topic} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm font-medium text-[var(--foreground)]">{t.topic}</span>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[var(--muted-foreground)]">{t.count} sessions</span>
                  <span className="text-sm font-semibold text-[var(--primary)]">
                    {formatMinutes(t.total_minutes)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 7-day bar chart (CSS only) */}
      {stats?.daily_breakdown && stats.daily_breakdown.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Last 7 Days
          </h2>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex h-32 items-end justify-between gap-2">
              {stats.daily_breakdown.map((d) => {
                const maxMins = Math.max(...stats.daily_breakdown.map((x) => x.total_minutes), 1);
                const pct = (d.total_minutes / maxMins) * 100;
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      {formatMinutes(d.total_minutes)}
                    </span>
                    <div className="w-full rounded-t-md bg-[var(--primary)]/20 relative" style={{ height: '80px' }}>
                      <div
                        className="absolute bottom-0 w-full rounded-t-md bg-[var(--primary)] transition-all duration-500"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      {new Date(d.date).toLocaleDateString('en-GB', { weekday: 'short' })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
