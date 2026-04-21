<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SessionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'topic'             => $this->topic,
            'status'            => $this->status,
            'started_at'        => $this->started_at->toISOString(),
            'ended_at'          => $this->ended_at?->toISOString(),
            'duration_seconds'  => $this->duration_seconds,
            'duration_minutes'  => $this->duration_minutes,
            'formatted_duration'=> $this->formatted_duration,
            'points_earned'     => $this->points_earned,
            'notes'             => $this->notes,
            'created_at'        => $this->created_at->toISOString(),
        ];
    }
}
