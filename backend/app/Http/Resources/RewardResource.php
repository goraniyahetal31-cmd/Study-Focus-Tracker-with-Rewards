<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RewardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $claimedCount = $this->whenLoaded('userRewards', fn () => $this->userRewards->count(), 0);

        return [
            'id'               => $this->id,
            'name'             => $this->name,
            'slug'             => $this->slug,
            'description'      => $this->description,
            'icon'             => $this->icon,
            'category'         => $this->category,
            'points_cost'      => $this->points_cost,
            'required_minutes' => $this->required_minutes,
            'is_active'        => $this->is_active,
            'claimed_count'    => $claimedCount,
            'is_claimed'       => $claimedCount > 0,
        ];
    }
}
