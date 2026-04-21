<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Feature tests for the study-session API endpoints.
 *
 * Covers: start, list, active, pause, resume, complete, abandon, delete,
 * authorisation (users cannot touch other users' sessions).
 */
class SessionApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    // ─── Start ──────────────────────────────────────────────────────────────

    /** @test */
    public function authenticated_user_can_start_a_session(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Mathematics'])
            ->assertStatus(201)
            ->assertJsonPath('session.status', 'active')
            ->assertJsonPath('session.topic', 'Mathematics');

        $this->assertDatabaseHas('study_sessions', [
            'user_id' => $this->user->id,
            'topic'   => 'Mathematics',
            'status'  => 'active',
        ]);
    }

    /** @test */
    public function session_can_be_started_without_a_topic(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', [])
            ->assertStatus(201)
            ->assertJsonPath('session.topic', null);
    }

    /** @test */
    public function unauthenticated_user_cannot_start_a_session(): void
    {
        $this->postJson('/api/v1/sessions', ['topic' => 'Physics'])
            ->assertUnauthorized();
    }

    // ─── List ───────────────────────────────────────────────────────────────

    /** @test */
    public function user_can_list_their_own_sessions(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Session A']);
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Session B']);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/v1/sessions')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta']);

        $this->assertGreaterThanOrEqual(2, count($response->json('data')));
    }

    /** @test */
    public function user_cannot_see_another_users_sessions(): void
    {
        $otherUser = User::factory()->create();
        $this->actingAs($otherUser, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Secret Study']);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/v1/sessions')
            ->assertOk();

        $this->assertCount(0, $response->json('data'));
    }

    // ─── Active ─────────────────────────────────────────────────────────────

    /** @test */
    public function active_endpoint_returns_null_when_no_session_running(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/v1/sessions/active')
            ->assertOk()
            ->assertJsonPath('session', null);
    }

    /** @test */
    public function active_endpoint_returns_the_running_session(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Physics']);

        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/v1/sessions/active')
            ->assertOk()
            ->assertJsonPath('session.status', 'active');
    }

    // ─── Pause → Resume → Complete ──────────────────────────────────────────

    /** @test */
    public function user_can_pause_an_active_session(): void
    {
        $created = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Biology'])
            ->json('session');

        $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$created['id']}", ['action' => 'pause'])
            ->assertOk()
            ->assertJsonPath('session.status', 'paused');
    }

    /** @test */
    public function user_can_resume_a_paused_session(): void
    {
        $created = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Chemistry'])
            ->json('session');

        $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$created['id']}", ['action' => 'pause']);

        $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$created['id']}", ['action' => 'resume'])
            ->assertOk()
            ->assertJsonPath('session.status', 'active');
    }

    /** @test */
    public function completing_a_session_earns_points_and_updates_user_totals(): void
    {
        $created = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'History'])
            ->json('session');

        // Artificially push started_at back 2 minutes so duration > 0
        \App\Models\StudySession::find($created['id'])->update([
            'started_at' => now()->subMinutes(2),
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$created['id']}", [
                'action' => 'complete',
                'notes'  => 'Finished chapter 3',
            ])
            ->assertOk()
            ->assertJsonPath('session.status', 'completed');

        $this->assertGreaterThan(0, $response->json('session.points_earned'));
        $this->assertDatabaseHas('points_ledger', [
            'user_id' => $this->user->id,
            'type'    => 'session_complete',
        ]);

        $this->user->refresh();
        $this->assertGreaterThan(0, $this->user->total_points);
        $this->assertGreaterThan(0, $this->user->total_study_minutes);
    }

    /** @test */
    public function abandoning_a_session_does_not_award_points(): void
    {
        $created = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Geography'])
            ->json('session');

        $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$created['id']}", ['action' => 'abandon'])
            ->assertOk()
            ->assertJsonPath('session.status', 'abandoned');

        $this->user->refresh();
        $this->assertSame(0, $this->user->total_points);
    }

    // ─── Validation ─────────────────────────────────────────────────────────

    /** @test */
    public function update_rejects_an_invalid_action(): void
    {
        $created = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', [])
            ->json('session');

        $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$created['id']}", ['action' => 'explode'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['action']);
    }

    // ─── Authorisation ──────────────────────────────────────────────────────

    /** @test */
    public function user_cannot_modify_another_users_session(): void
    {
        $otherUser = User::factory()->create();
        $session   = $this->actingAs($otherUser, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Private'])
            ->json('session');

        $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/v1/sessions/{$session['id']}", ['action' => 'complete'])
            ->assertForbidden();
    }

    /** @test */
    public function user_can_delete_their_own_session(): void
    {
        $created = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/v1/sessions', ['topic' => 'Temp'])
            ->json('session');

        $this->actingAs($this->user, 'sanctum')
            ->deleteJson("/api/v1/sessions/{$created['id']}")
            ->assertOk();

        $this->assertDatabaseMissing('study_sessions', ['id' => $created['id']]);
    }
}
