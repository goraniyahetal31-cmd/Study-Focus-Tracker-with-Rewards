<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudySession extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'topic',
        'started_at',
        'ended_at',
        'duration_seconds',
        'status',
        'points_earned',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at'   => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getDurationMinutesAttribute(): int
    {
        return (int) ($this->duration_seconds / 60);
    }

    public function getFormattedDurationAttribute(): string
    {
        $hours   = intdiv($this->duration_seconds, 3600);
        $minutes = intdiv($this->duration_seconds % 3600, 60);
        $seconds = $this->duration_seconds % 60;

        if ($hours > 0) {
            return sprintf('%02dh %02dm %02ds', $hours, $minutes, $seconds);
        }

        return sprintf('%02dm %02ds', $minutes, $seconds);
    }

    /** Points earned: 1 point per minute studied (rounded down). */
    public static function calculatePoints(int $durationSeconds): int
    {
        return intdiv($durationSeconds, 60);
    }
}
