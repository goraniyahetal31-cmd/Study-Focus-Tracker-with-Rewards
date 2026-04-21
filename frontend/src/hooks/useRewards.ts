'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { rewardsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export function useRewards() {
  return useQuery({
    queryKey: ['rewards'],
    queryFn: rewardsApi.list,
    staleTime: 1000 * 60 * 5,
  });
}

export function useMyRewards() {
  return useQuery({
    queryKey: ['myRewards'],
    queryFn: rewardsApi.myClaims,
    staleTime: 1000 * 60,
  });
}

export function useClaimReward() {
  const qc = useQueryClient();
  const { user, updateUser } = useAuthStore();

  return useMutation({
    mutationFn: (rewardId: number) => rewardsApi.claim(rewardId),
    onSuccess: (data) => {
      if (user) {
        updateUser({ ...user, total_points: data.total_points });
      }
      qc.invalidateQueries({ queryKey: ['rewards'] });
      qc.invalidateQueries({ queryKey: ['myRewards'] });
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
