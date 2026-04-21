'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sessionsApi } from '@/lib/api';
import { useTimerStore } from '@/store/timerStore';
import type { SessionFilters } from '@/types';

export function useSessions(filters?: SessionFilters) {
  return useQuery({
    queryKey: ['sessions', filters],
    queryFn: () => sessionsApi.list(filters),
    staleTime: 1000 * 30,
  });
}

export function useActiveSession() {
  const { setActiveSession, startTick, setElapsedSeconds } = useTimerStore();

  const query = useQuery({
    queryKey: ['activeSession'],
    queryFn: sessionsApi.active,
    staleTime: 1000 * 10,
  });

  useEffect(() => {
    if (query.data) {
      setActiveSession(query.data);
      setElapsedSeconds(query.data.duration_seconds);
      if (query.data.status === 'active') startTick();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data]);

  return query;
}

export function useStartSession() {
  const qc = useQueryClient();
  const { setActiveSession, setElapsedSeconds, startTick } = useTimerStore();

  return useMutation({
    mutationFn: (topic?: string) => sessionsApi.start(topic),
    onSuccess: (session) => {
      setActiveSession(session);
      setElapsedSeconds(0);
      startTick();
      qc.invalidateQueries({ queryKey: ['activeSession'] });
      qc.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}

export function usePauseSession() {
  const qc = useQueryClient();
  const { activeSession, stopTick, setActiveSession } = useTimerStore();

  return useMutation({
    mutationFn: () => sessionsApi.pause(activeSession!.id),
    onSuccess: (session) => {
      stopTick();
      setActiveSession(session);
      qc.invalidateQueries({ queryKey: ['activeSession'] });
    },
  });
}

export function useResumeSession() {
  const qc = useQueryClient();
  const { activeSession, setActiveSession, startTick, setElapsedSeconds } = useTimerStore();

  return useMutation({
    mutationFn: () => sessionsApi.resume(activeSession!.id),
    onSuccess: (session) => {
      setActiveSession(session);
      setElapsedSeconds(session.duration_seconds);
      startTick();
      qc.invalidateQueries({ queryKey: ['activeSession'] });
    },
  });
}

export function useCompleteSession() {
  const qc = useQueryClient();
  const { activeSession, stopTick, reset } = useTimerStore();

  return useMutation({
    mutationFn: (notes?: string) => sessionsApi.complete(activeSession!.id, notes),
    onSuccess: () => {
      stopTick();
      reset();
      qc.invalidateQueries({ queryKey: ['activeSession'] });
      qc.invalidateQueries({ queryKey: ['sessions'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export function useAbandonSession() {
  const qc = useQueryClient();
  const { activeSession, stopTick, reset } = useTimerStore();

  return useMutation({
    mutationFn: () => sessionsApi.abandon(activeSession!.id),
    onSuccess: () => {
      stopTick();
      reset();
      qc.invalidateQueries({ queryKey: ['activeSession'] });
      qc.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}
