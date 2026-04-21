<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Feature tests for GET /api/v1/stats
 *
 * Covers: unauthenticated rejection, empty-state defaults,
 * and aggregation after completed sessions.
 */
class StatsApiTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function unauthenticated_request_is_rejected(): void
    {
        $this->getJson('/api/v1/stats')->assertUnauthorized();
    }

    /** @test */
    public function stats_return_zeros_for_a_new_user(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/stats')
            ->assertOk()
            ->assertJson([
                'today_minutes'  => 0,
                'week_minutes'   => 0,
                'total_sessions' => 0,
                'total_points'   => 0,
                'streak_days'    => 0,
            ]);
    }

    /** @test */
    public function stats_include_correct_data_after_a_completed_session(): void
    {
        $user = User::factory()->create(['total_points' => 0]);

        // Manually insert a completed session to avoid async time concerns
        $user->studySessions()->create([
            'topic'            => 'Mathematics',
            'started_at'       => now()->subMinutes(30),
            'ended_at'         => now(),
            'duration_seconds' => 1800,
            'status'           => 'completed',
            'points_earned'    => 30,
        ]);
        $user->update([
            'total_points'        => 30,
            'total_study_minutes' => 30,
            'current_streak_days' => 1,
            'last_study_date'     => today(),
        ]);

        $response = $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/stats')
            ->assertOk();

        $this->assertSame(30, $response->json('today_minutes'));
        $this->assertSame(1,  $response->json('total_sessions'));
        $this->assertSame(30, $response->json('total_points'));
        $this->assertSame(1,  $response->json('streak_days'));
        $this->assertNotEmpty($response->json('top_topics'));
    }

    /** @test */
    public function stats_response_contains_required_structure(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/stats')
            ->assertOk()
            ->assertJsonStructure([
                'today_minutes',
                'week_minutes',
                'month_minutes',
                'total_sessions',
                'total_points',
                'total_minutes',
                'streak_days',
                'longest_streak',
                'top_topics',
                'daily_breakdown',
            ]);
    }
}
