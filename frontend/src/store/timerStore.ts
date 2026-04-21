import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StudySession } from '@/types';

interface TimerState {
  activeSession: StudySession | null;
  elapsedSeconds: number; // seconds accumulated client-side since last start/resume
  clientStartedAt: number | null; // Date.now() when the timer tick began
  isRunning: boolean;

  setActiveSession: (session: StudySession | null) => void;
  setElapsedSeconds: (s: number) => void;
  startTick: () => void;
  stopTick: () => void;
  reset: () => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set) => ({
      activeSession: null,
      elapsedSeconds: 0,
      clientStartedAt: null,
      isRunning: false,

      setActiveSession: (session) => set({ activeSession: session }),

      setElapsedSeconds: (elapsedSeconds) => set({ elapsedSeconds }),

      startTick: () => set({ isRunning: true, clientStartedAt: Date.now() }),

      stopTick: () =>
        set((state) => ({
          isRunning: false,
          elapsedSeconds: state.clientStartedAt
            ? state.elapsedSeconds + Math.floor((Date.now() - state.clientStartedAt) / 1000)
            : state.elapsedSeconds,
          clientStartedAt: null,
        })),

      reset: () =>
        set({ activeSession: null, elapsedSeconds: 0, clientStartedAt: null, isRunning: false }),
    }),
    {
      name: 'timer-store',
      // Only persist the session + elapsed so page refresh restores state
      partialize: (state) => ({
        activeSession: state.activeSession,
        elapsedSeconds: state.elapsedSeconds,
        clientStartedAt: state.clientStartedAt,
        isRunning: state.isRunning,
      }),
    },
  ),
);
