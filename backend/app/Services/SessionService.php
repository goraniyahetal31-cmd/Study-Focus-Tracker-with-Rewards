<?php

namespace App\Services;

use App\Models\PointsLedger;
use App\Models\StudySession;
use App\Models\User;
use Carbon\Carbon;

class SessionService
{
    /**
     * Start a new study session for the given user.
     */
    public function start(User $user, array $data): StudySession
    {
        return $user->studySessions()->create([
            'topic'      => $data['topic'] ?? null,
            'started_at' => now(),
            'status'     => 'active',
        ]);
    }

    /**
     * Pause an active session.
     */
    public function pause(StudySession $session): StudySession
    {
        $elapsed = $session->started_at->diffInSeconds(now());

        $session->update([
            'status'           => 'paused',
            'duration_seconds' => $session->duration_seconds + $elapsed,
            'started_at'       => now(), // reset anchor so resume works
        ]);

        return $session->fresh();
    }

    /**
     * Resume a paused session.
     */
    public function resume(StudySession $session): StudySession
    {
        $session->update([
            'status'     => 'active',
            'started_at' => now(),
        ]);

        return $session->fresh();
    }

    /**
     * Complete a session, calculate points, update streaks.
     */
    public function complete(StudySession $session, array $data = []): StudySession
    {
        $elapsed      = $session->status === 'active'
            ? $session->started_at->diffInSeconds(now())
            : 0;
        $totalSeconds = $session->duration_seconds + $elapsed;
        $points       = StudySession::calculatePoints($totalSeconds);

        $session->update([
            'ended_at'         => now(),
            'duration_seconds' => $totalSeconds,
            'status'           => 'completed',
            'points_earned'    => $points,
            'notes'            => $data['notes'] ?? $session->notes,
        ]);

        $user = $session->user;

        // Record points in ledger
        PointsLedger::create([
            'user_id'     => $user->id,
            'amount'      => $points,
            'type'        => 'session_complete',
            'description' => "Completed study session: " . ($session->topic ?? 'General study'),
            'source_type' => StudySession::class,
            'source_id'   => $session->id,
        ]);

        // Update user aggregate columns
        $this->updateUserStats($user, $totalSeconds, $points);

        return $session->fresh();
    }

    /**
     * Abandon an active/paused session without earning points.
     */
    public function abandon(StudySession $session): StudySession
    {
        $session->update([
            'ended_at' => now(),
            'status'   => 'abandoned',
        ]);

        return $session->fresh();
    }

    private function updateUserStats(User $user, int $durationSeconds, int $points): void
    {
        $studyMinutes = intdiv($durationSeconds, 60);
        $today        = Carbon::today()->toDateString();
        $yesterday    = Carbon::yesterday()->toDateString();

        $lastStudy     = $user->last_study_date?->toDateString();
        $newStreak     = $user->current_streak_days;

        if ($lastStudy === $yesterday) {
            $newStreak++;
        } elseif ($lastStudy !== $today) {
            $newStreak = 1;
        }

        $user->increment('total_points', $points);
        $user->increment('total_study_minutes', $studyMinutes);
        $user->update([
            'current_streak_days' => $newStreak,
            'longest_streak_days' => max($user->longest_streak_days, $newStreak),
            'last_study_date'     => $today,
        ]);
    }
}
