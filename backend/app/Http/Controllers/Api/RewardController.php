<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RewardResource;
use App\Http\Resources\UserRewardResource;
use App\Models\Reward;
use App\Services\RewardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RewardController extends Controller
{
    public function __construct(private readonly RewardService $rewardService) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $user    = $request->user();
        $rewards = Reward::active()
            ->with(['userRewards' => fn ($q) => $q->where('user_id', $user->id)])
            ->get();

        return RewardResource::collection($rewards);
    }

    public function claim(Request $request, Reward $reward): JsonResponse
    {
        try {
            $userReward = $this->rewardService->claim($request->user(), $reward);
        } catch (\RuntimeException $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }

        $request->user()->refresh();

        return response()->json([
            'user_reward'   => new UserRewardResource($userReward->load('reward')),
            'total_points'  => $request->user()->total_points,
        ], 201);
    }

    public function myClaims(Request $request): AnonymousResourceCollection
    {
        $claims = $request->user()
            ->userRewards()
            ->with('reward')
            ->orderByDesc('claimed_at')
            ->get();

        return UserRewardResource::collection($claims);
    }
}
