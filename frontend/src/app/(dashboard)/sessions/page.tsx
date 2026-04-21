'use client';

import { useState } from 'react';
import { useSessions } from '@/hooks/useSessions';
import { Loader2, Clock, BookOpen, Trophy, Trash2 } from 'lucide-react';
import { cn, formatMinutes } from '@/lib/utils';
import type { SessionFilters, SessionStatus } from '@/types';
import { format } from 'date-fns';
import { sessionsApi } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

const STATUS_LABELS: Record<SessionStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  abandoned: 'Abandoned',
};

const STATUS_COLORS: Record<SessionStatus, string> = {
  active: 'bg-green-500/15 text-green-400',
  paused: 'bg-amber-500/15 text-amber-400',
  completed: 'bg-blue-500/15 text-blue-400',
  abandoned: 'bg-red-500/15 text-red-400',
};

export default function SessionsPage() {
  const qc = useQueryClient();
  const [filters, setFilters] = useState<SessionFilters>({ per_page: 20 });
  const { data, isLoading, isFetching } = useSessions(filters);

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this session?')) return;
    await sessionsApi.delete(id);
    qc.invalidateQueries({ queryKey: ['sessions'] });
    qc.invalidateQueries({ queryKey: ['stats'] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Session History</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          {data?.meta.total ?? 0} total sessions
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="date"
          value={filters.date_from ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, date_from: e.target.value || undefined, page: 1 }))}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
        />
        <input
          type="date"
          value={filters.date_to ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, date_to: e.target.value || undefined, page: 1 }))}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
        />
        <input
          type="text"
          placeholder="Filter by topic..."
          value={filters.topic ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, topic: e.target.value || undefined, page: 1 }))}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none"
        />
        <select
          value={filters.status ?? ''}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              status: (e.target.value as SessionStatus) || undefined,
              page: 1,
            }))
          }
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        {(filters.date_from || filters.date_to || filters.topic || filters.status) && (
          <button
            onClick={() => setFilters({ per_page: 20 })}
            className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
          </div>
        ) : data?.data.length === 0 ? (
          <div className="py-16 text-center text-[var(--muted-foreground)]">
            <Clock className="mx-auto mb-2 h-8 w-8 opacity-40" />
            <p className="text-sm">No sessions found.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Topic', 'Date', 'Duration', 'Points', 'Status', ''].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {data?.data.map((s) => (
                <tr key={s.id} className="group transition-colors hover:bg-[var(--secondary)]/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                      <span className="text-[var(--foreground)]">{s.topic ?? '—'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {format(new Date(s.started_at), 'dd MMM yyyy, HH:mm')}
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">
                    {s.formatted_duration}
                  </td>
                  <td className="px-4 py-3">
                    {s.points_earned > 0 ? (
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Trophy className="h-3.5 w-3.5" />
                        {s.points_earned}
                      </div>
                    ) : (
                      <span className="text-[var(--muted-foreground)]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', STATUS_COLORS[s.status])}>
                      {STATUS_LABELS[s.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="rounded-lg p-1.5 text-[var(--muted-foreground)] opacity-0 transition-opacity hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {data && data.meta.last_page > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--muted-foreground)]">
            Page {data.meta.current_page} of {data.meta.last_page}
          </span>
          <div className="flex gap-2">
            <button
              disabled={data.meta.current_page === 1 || isFetching}
              onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={data.meta.current_page === data.meta.last_page || isFetching}
              onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
