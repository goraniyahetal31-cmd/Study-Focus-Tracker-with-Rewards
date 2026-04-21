<?php

namespace Tests\Feature;

use App\Models\Reward;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Feature tests for the rewards API.
 *
 * Covers: listing rewards, claiming with sufficient/insufficient points,
 * minimum-minute requirements, and the points ledger integrity.
 */
class RewardApiTest extends TestCase
{
    use RefreshDatabase;

    private User   $user;
    private Reward $reward;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['total_points' => 100]);

        $this->reward = Reward::create([
            'name'             => 'Coffee Break',
            'slug'             => 'coffee-break',
            'description'      => 'A well-earned break.',
            'icon'             => '☕',
            'category'         => 'general',
            'points_cost'      => 25,
            'required_minutes' => 0,
            'is_active'        => true,
            'sort_order'       => 1,
        ]);
    }

    // ─── Listing ────────────────────────────────────────────────────────────

    /** @test */
    public function authenticated_user_can_list_rewards(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/v1/rewards')
            ->assertOk()
            ->assertJsonStructure(['data' => [['id', 'name', 'points_cost', 'is_claimed']]]);
    }

    /** @test */
    public function unauthenticated_user_cannot_list_rewards(): void
    {
        $this->getJson('/api/v1/rewards')->assertUnauthorized();
    }

    // ─── Claiming ───────────────────────────────────────────────────────────

    /** @test */
    public function user_can_claim_a_reward_with_sufficient_points(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/v1/rewards/{$this->reward->id}/claim")
            ->assertStatus(201)
            ->assertJsonStructure(['user_reward', 'total_points']);

        $this->assertDatabaseHas('user_rewards', [
            'user_id'  => $this->user->id,
            'reward_id' => $this->reward->id,
        ]);

        // Points deducted
        $this->user->refresh();
        $this->assertSame(75, $this->user->total_points); // 100 - 25
    }

    /** @test */
    public function claiming_records_a_negative_entry_in_the_points_ledger(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/v1/rewards/{$this->reward->id}/claim")
            ->assertStatus(201);

        $this->assertDatabaseHas('points_ledger', [
            'user_id' => $this->user->id,
            'type'    => 'reward_claimed',
            'amount'  => -25,
        ]);
    }

    /** @test */
    public function user_cannot_claim_a_reward_with_insufficient_points(): void
    {
        $this->user->update(['total_points' => 10]); // less than cost of 25

        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/v1/rewards/{$this->reward->id}/claim")
            ->assertStatus(422)
            ->assertJsonFragment(['error' => 'Insufficient points to claim this reward.']);
    }

    /** @test */
    public function user_cannot_claim_a_reward_without_required_study_minutes(): void
    {
        $minuteReward = Reward::create([
            'name'             => 'One Hour Hero',
            'slug'             => 'one-hour-hero',
            'icon'             => '⏰',
            'category'         => 'milestone',
            'points_cost'      => 0,
            'required_minutes' => 60,
            'is_active'        => true,
            'sort_order'       => 10,
        ]);

        // User has 0 study minutes
        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/v1/rewards/{$minuteReward->id}/claim")
            ->assertStatus(422)
            ->assertJsonPath('error', "You need 60 study minutes to unlock this reward.");
    }

    /** @test */
    public function user_can_claim_a_zero_cost_milestone_reward(): void
    {
        $milestone = Reward::create([
            'name'             => 'First Session',
            'slug'             => 'first-session',
            'icon'             => '🎯',
            'category'         => 'milestone',
            'points_cost'      => 0,
            'required_minutes' => 0,
            'is_active'        => true,
            'sort_order'       => 1,
        ]);

        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/v1/rewards/{$milestone->id}/claim")
            ->assertStatus(201);

        $this->user->refresh();
        $this->assertSame(100, $this->user->total_points); // unchanged
    }

    // ─── My claims ──────────────────────────────────────────────────────────

    /** @test */
    public function user_can_list_their_own_claimed_rewards(): void
    {
        $this->actingAs($this->user, 'sanctum')
            ->postJson("/api/v1/rewards/{$this->reward->id}/claim");

        $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/v1/my-rewards')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }
}
