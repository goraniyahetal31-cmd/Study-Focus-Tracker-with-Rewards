<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                   => $this->id,
            'name'                 => $this->name,
            'email'                => $this->email,
            'total_points'         => $this->total_points,
            'total_study_minutes'  => $this->total_study_minutes,
            'current_streak_days'  => $this->current_streak_days,
            'longest_streak_days'  => $this->longest_streak_days,
            'last_study_date'      => $this->last_study_date?->toDateString(),
            'created_at'           => $this->created_at->toDateTimeString(),
        ];
    }
}
