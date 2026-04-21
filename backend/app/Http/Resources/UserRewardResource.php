<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserRewardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'           => $this->id,
            'reward'       => new RewardResource($this->whenLoaded('reward')),
            'points_spent' => $this->points_spent,
            'claimed_at'   => $this->claimed_at->toISOString(),
        ];
    }
}
