'use client';

import { useRewards, useMyRewards, useClaimReward } from '@/hooks/useRewards';
import { useAuthStore } from '@/store/authStore';
import { Loader2, CheckCircle2, Lock, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Reward, RewardCategory } from '@/types';
import { toast } from 'sonner';

const CATEGORY_LABELS: Record<RewardCategory, string> = {
  general: 'General',
  milestone: 'Milestones',
  streak: 'Streaks',
  special: 'Special',
};

function RewardCard({ reward, userPoints, userMinutes, onClaim, isClaiming }: {
  reward: Reward;
  userPoints: number;
  userMinutes: number;
  onClaim: (id: number) => void;
  isClaiming: boolean;
}) {
  const canAfford = userPoints >= reward.points_cost;
  const meetsMinutes = userMinutes >= reward.required_minutes;
  const canClaim = canAfford && meetsMinutes && !reward.is_claimed;

  return (
    <div
      className={cn(
        'rounded-2xl border p-5 flex flex-col gap-3 transition-colors',
        reward.is_claimed
          ? 'border-green-500/30 bg-green-500/5'
          : canClaim
          ? 'border-[var(--primary)]/30 bg-[var(--card)] hover:border-[var(--primary)]/60'
          : 'border-[var(--border)] bg-[var(--card)] opacity-70',
      )}
    >
      {/* Icon + claimed badge */}
      <div className="flex items-start justify-between">
        <span className="text-3xl">{reward.icon}</span>
        {reward.is_claimed && (
          <span className="flex items-center gap-1 rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-400">
            <CheckCircle2 className="h-3 w-3" /> Claimed
          </span>
        )}
        {!reward.is_claimed && !canClaim && (
          <Lock className="h-4 w-4 text-[var(--muted-foreground)]" />
        )}
      </div>

      <div className="flex-1">
        <h3 className="font-semibold text-[var(--foreground)]">{reward.name}</h3>
        {reward.description && (
          <p className="mt-1 text-xs text-[var(--muted-foreground)] leading-relaxed">{reward.description}</p>
        )}
      </div>

      {/* Requirements */}
      <div className="flex items-center gap-3 text-xs">
        {reward.points_cost > 0 && (
          <span className={cn('flex items-center gap-1', canAfford ? 'text-yellow-400' : 'text-[var(--muted-foreground)]')}>
            <Star className="h-3 w-3" />
            {reward.points_cost} pts
          </span>
        )}
        {reward.required_minutes > 0 && (
          <span className={cn(meetsMinutes ? 'text-blue-400' : 'text-[var(--muted-foreground)]')}>
            ⏱ {reward.required_minutes}m required
          </span>
        )}
        {reward.points_cost === 0 && reward.required_minutes === 0 && (
          <span className="text-[var(--muted-foreground)]">Free milestone</span>
        )}
      </div>

      {!reward.is_claimed && (
        <button
          onClick={() => onClaim(reward.id)}
          disabled={!canClaim || isClaiming}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition-opacity',
            canClaim
              ? 'bg-[var(--primary)] text-white hover:opacity-90'
              : 'bg-[var(--secondary)] text-[var(--muted-foreground)] cursor-not-allowed',
          )}
        >
          {isClaiming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {canClaim ? 'Claim Reward' : 'Locked'}
        </button>
      )}
    </div>
  );
}

export default function RewardsPage() {
  const { user } = useAuthStore();
  const { data: rewards, isLoading } = useRewards();
  const { mutate: claim, isPending: isClaiming, variables: claimingId } = useClaimReward();

  const handleClaim = (id: number) => {
    claim(id, {
      onSuccess: () => toast.success('Reward claimed!'),
      onError: (err: unknown) => {
        const msg =
          err && typeof err === 'object' && 'response' in err
            ? ((err as { response?: { data?: { error?: string } } }).response?.data?.error ?? 'Failed to claim.')
            : 'Failed to claim.';
        toast.error(msg);
      },
    });
  };

  const categories = Array.from(
    new Set(rewards?.map((r) => r.category) ?? [])
  ) as RewardCategory[];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Rewards</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Earn points by studying and redeem them for rewards.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-2">
          <Star className="h-4 w-4 text-yellow-400" />
          <span className="font-bold text-yellow-400">{user?.total_points ?? 0}</span>
          <span className="text-xs text-yellow-400/70">points</span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Loading rewards...</span>
        </div>
      ) : (
        categories.map((cat) => (
          <section key={cat}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              {CATEGORY_LABELS[cat]}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rewards
                ?.filter((r) => r.category === cat)
                .map((reward) => (
                  <RewardCard
                    key={reward.id}
                    reward={reward}
                    userPoints={user?.total_points ?? 0}
                    userMinutes={user?.total_study_minutes ?? 0}
                    onClaim={handleClaim}
                    isClaiming={isClaiming && claimingId === reward.id}
                  />
                ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
