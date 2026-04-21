'use client';

import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/lib/api';

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: statsApi.summary,
    staleTime: 1000 * 60,
    refetchInterval: 1000 * 60 * 2,
  });
}
