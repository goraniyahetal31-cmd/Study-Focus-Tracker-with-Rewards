<?php

namespace App\Services;

use App\Models\PointsLedger;
use App\Models\Reward;
use App\Models\User;
use App\Models\UserReward;
use Illuminate\Support\Facades\DB;

class RewardService
{
    /**
     * Claim a reward for the user. Returns the UserReward if successful.
     *
     * @throws \RuntimeException on insufficient points or already claimed (single-claim rewards).
     */
    public function claim(User $user, Reward $reward): UserReward
    {
        if ($user->total_points < $reward->points_cost) {
            throw new \RuntimeException('Insufficient points to claim this reward.');
        }

        if ($reward->required_minutes > 0 && $user->total_study_minutes < $reward->required_minutes) {
            throw new \RuntimeException(
                "You need {$reward->required_minutes} study minutes to unlock this reward."
            );
        }

        return DB::transaction(function () use ($user, $reward) {
            $userReward = UserReward::create([
                'user_id'      => $user->id,
                'reward_id'    => $reward->id,
                'points_spent' => $reward->points_cost,
                'claimed_at'   => now(),
            ]);

            // Deduct points
            $user->decrement('total_points', $reward->points_cost);

            // Log the spend in ledger
            PointsLedger::create([
                'user_id'     => $user->id,
                'amount'      => -$reward->points_cost,
                'type'        => 'reward_claimed',
                'description' => "Claimed reward: {$reward->name}",
                'source_type' => UserReward::class,
                'source_id'   => $userReward->id,
            ]);

            return $userReward;
        });
    }
}
