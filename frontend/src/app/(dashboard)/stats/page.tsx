'use client';

import { useStats } from '@/hooks/useStats';
import { useAuthStore } from '@/store/authStore';
import { Loader2, Flame, Clock, Trophy, BarChart3 } from 'lucide-react';
import { formatMinutes } from '@/lib/utils';
import { format } from 'date-fns';

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[var(--foreground)]">{value}</p>
      {sub && <p className="mt-1 text-xs text-[var(--muted-foreground)]">{sub}</p>}
    </div>
  );
}

export default function StatsPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useStats();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Statistics</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">Your full study overview</p>
      </div>

      {/* Overview grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total sessions" value={data?.total_sessions ?? 0} />
        <Stat label="Total time" value={formatMinutes(data?.total_minutes ?? 0)} />
        <Stat label="Current streak" value={`${data?.streak_days ?? 0} days`} />
        <Stat label="Longest streak" value={`${data?.longest_streak ?? 0} days`} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat label="Today" value={formatMinutes(data?.today_minutes ?? 0)} />
        <Stat label="This week" value={formatMinutes(data?.week_minutes ?? 0)} />
        <Stat label="This month" value={formatMinutes(data?.month_minutes ?? 0)} />
      </div>

      {/* 7-day breakdown */}
      {data?.daily_breakdown && data.daily_breakdown.length > 0 && (
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            <BarChart3 className="h-4 w-4" /> Last 7 days
          </h2>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex h-40 items-end justify-between gap-3">
              {data.daily_breakdown.map((d) => {
                const maxMins = Math.max(...data.daily_breakdown.map((x) => x.total_minutes), 1);
                const pct = (d.total_minutes / maxMins) * 100;
                return (
                  <div key={d.date} className="group flex flex-1 flex-col items-center gap-1">
                    <span className="text-[10px] font-medium text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatMinutes(d.total_minutes)}
                    </span>
                    <div className="w-full rounded-t-md bg-[var(--secondary)] relative" style={{ height: '120px' }}>
                      <div
                        className="absolute bottom-0 w-full rounded-t-md bg-[var(--primary)] transition-all duration-700"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      {format(new Date(d.date), 'EEE')}
                    </span>
                    <span className="text-[9px] text-[var(--muted-foreground)] opacity-70">
                      {d.session_count} {d.session_count === 1 ? 'session' : 'sessions'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Top topics */}
      {data?.top_topics && data.top_topics.length > 0 && (
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            <Trophy className="h-4 w-4" /> Top Topics
          </h2>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] divide-y divide-[var(--border)]">
            {data.top_topics.map((t, i) => {
              const maxMins = data.top_topics[0].total_minutes;
              const pct = (t.total_minutes / maxMins) * 100;
              return (
                <div key={t.topic} className="px-5 py-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--secondary)] text-[10px] font-bold text-[var(--muted-foreground)]">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-[var(--foreground)]">{t.topic}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                      <span>{t.count} sessions</span>
                      <span className="font-semibold text-[var(--primary)]">{formatMinutes(t.total_minutes)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--secondary)]">
                    <div
                      className="h-full rounded-full bg-[var(--primary)] transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
