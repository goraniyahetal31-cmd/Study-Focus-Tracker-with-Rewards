'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Square, X, BookOpen, Loader2 } from 'lucide-react';
import { cn, formatDuration } from '@/lib/utils';
import { useTimerStore } from '@/store/timerStore';
import {
  useStartSession,
  usePauseSession,
  useResumeSession,
  useCompleteSession,
  useAbandonSession,
} from '@/hooks/useSessions';

export function Timer() {
  const { activeSession, elapsedSeconds, isRunning, clientStartedAt, setElapsedSeconds } = useTimerStore();
  const [displaySeconds, setDisplaySeconds] = useState(elapsedSeconds);
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useStartSession();
  const pause = usePauseSession();
  const resume = useResumeSession();
  const complete = useCompleteSession();
  const abandon = useAbandonSession();

  // Tick: update display every second
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const extraSeconds = clientStartedAt
          ? Math.floor((Date.now() - clientStartedAt) / 1000)
          : 0;
        setDisplaySeconds(elapsedSeconds + extraSeconds);
      }, 1000);
    } else {
      setDisplaySeconds(elapsedSeconds);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, elapsedSeconds, clientStartedAt]);

  const handleStart = () => {
    start.mutate(topic || undefined);
    setTopic('');
  };

  const handleComplete = () => {
    complete.mutate(notes || undefined);
    setNotes('');
    setShowNotes(false);
  };

  const isLoading =
    start.isPending || pause.isPending || resume.isPending || complete.isPending || abandon.isPending;

  if (!activeSession) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="mb-4 text-lg font-semibold text-[var(--foreground)]">Start a focus session</h2>
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2.5">
          <BookOpen className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleStart()}
            placeholder="What are you studying? (optional)"
            className="flex-1 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
          />
        </div>
        <button
          onClick={handleStart}
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {start.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-white" />}
          Start Session
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-2xl border p-6 transition-colors',
        isRunning
          ? 'border-[var(--primary)]/40 bg-[var(--primary)]/5'
          : 'border-amber-500/30 bg-amber-500/5',
      )}
    >
      {/* Topic */}
      {activeSession.topic && (
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[var(--primary)]" />
          <span className="text-sm font-medium text-[var(--foreground)]">{activeSession.topic}</span>
        </div>
      )}

      {/* Timer display */}
      <div className="mb-2 text-center">
        <span className="font-mono text-6xl font-bold tabular-nums text-[var(--foreground)]">
          {formatDuration(displaySeconds)}
        </span>
      </div>

      {/* Status badge */}
      <div className="mb-6 flex justify-center">
        <span
          className={cn(
            'rounded-full px-3 py-1 text-xs font-medium',
            isRunning
              ? 'bg-green-500/15 text-green-400'
              : 'bg-amber-500/15 text-amber-400',
          )}
        >
          {isRunning ? '● Focusing' : '⏸ Paused'}
        </span>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {isRunning ? (
          <button
            onClick={() => pause.mutate()}
            disabled={isLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 py-2.5 text-sm font-medium text-amber-400 transition-colors hover:bg-amber-500/20 disabled:opacity-60"
          >
            {pause.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pause className="h-4 w-4" />}
            Pause
          </button>
        ) : (
          <button
            onClick={() => resume.mutate()}
            disabled={isLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 py-2.5 text-sm font-medium text-[var(--primary)] transition-colors hover:bg-[var(--primary)]/20 disabled:opacity-60"
          >
            {resume.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
            Resume
          </button>
        )}

        <button
          onClick={() => setShowNotes((v) => !v)}
          disabled={isLoading}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <Square className="h-4 w-4" />
          Complete
        </button>

        <button
          onClick={() => abandon.mutate()}
          disabled={isLoading}
          className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--secondary)] px-3 py-2.5 text-sm text-[var(--muted-foreground)] transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-60"
          title="Abandon session (no points)"
        >
          {abandon.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
        </button>
      </div>

      {/* Notes modal inline */}
      {showNotes && (
        <div className="mt-4 space-y-3">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add session notes (optional)..."
            rows={3}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none resize-none"
          />
          <div className="flex gap-2">
            <button
              onClick={handleComplete}
              disabled={isLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {complete.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Finish &amp; Earn Points
            </button>
            <button
              onClick={() => setShowNotes(false)}
              className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
