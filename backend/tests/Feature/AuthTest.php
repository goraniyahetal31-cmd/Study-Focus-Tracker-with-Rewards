<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Feature tests for POST /api/v1/register and POST /api/v1/login.
 *
 * Uses RefreshDatabase so each test starts with a clean SQLite in-memory DB.
 */
class AuthTest extends TestCase
{
    use RefreshDatabase;

    // ─── Register ───────────────────────────────────────────────────────────

    /** @test */
    public function a_user_can_register_with_valid_credentials(): void
    {
        $response = $this->postJson('/api/v1/register', [
            'name'                  => 'Jane Smith',
            'email'                 => 'jane@example.com',
            'password'              => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonStructure([
                'user'  => ['id', 'name', 'email', 'total_points'],
                'token',
            ]);

        $this->assertDatabaseHas('users', ['email' => 'jane@example.com']);
    }

    /** @test */
    public function registration_fails_when_email_is_missing(): void
    {
        $this->postJson('/api/v1/register', [
            'name'                  => 'Jane Smith',
            'password'              => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertStatus(422)->assertJsonValidationErrors(['email']);
    }

    /** @test */
    public function registration_fails_when_password_is_too_short(): void
    {
        $this->postJson('/api/v1/register', [
            'name'                  => 'Jane Smith',
            'email'                 => 'jane@example.com',
            'password'              => 'short',
            'password_confirmation' => 'short',
        ])->assertStatus(422)->assertJsonValidationErrors(['password']);
    }

    /** @test */
    public function registration_fails_when_passwords_do_not_match(): void
    {
        $this->postJson('/api/v1/register', [
            'name'                  => 'Jane Smith',
            'email'                 => 'jane@example.com',
            'password'              => 'secret123',
            'password_confirmation' => 'different',
        ])->assertStatus(422)->assertJsonValidationErrors(['password']);
    }

    /** @test */
    public function registration_fails_when_email_is_already_taken(): void
    {
        User::factory()->create(['email' => 'jane@example.com']);

        $this->postJson('/api/v1/register', [
            'name'                  => 'Jane Smith',
            'email'                 => 'jane@example.com',
            'password'              => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertStatus(422)->assertJsonValidationErrors(['email']);
    }

    // ─── Login ──────────────────────────────────────────────────────────────

    /** @test */
    public function a_user_can_login_with_correct_credentials(): void
    {
        $user = User::factory()->create([
            'email'    => 'jane@example.com',
            'password' => bcrypt('secret123'),
        ]);

        $this->postJson('/api/v1/login', [
            'email'    => 'jane@example.com',
            'password' => 'secret123',
        ])
            ->assertOk()
            ->assertJsonStructure(['user' => ['id', 'email'], 'token']);
    }

    /** @test */
    public function login_fails_with_wrong_password(): void
    {
        User::factory()->create([
            'email'    => 'jane@example.com',
            'password' => bcrypt('secret123'),
        ]);

        $this->postJson('/api/v1/login', [
            'email'    => 'jane@example.com',
            'password' => 'wrongpassword',
        ])->assertStatus(422)->assertJsonValidationErrors(['email']);
    }

    /** @test */
    public function login_fails_with_nonexistent_email(): void
    {
        $this->postJson('/api/v1/login', [
            'email'    => 'nobody@example.com',
            'password' => 'secret123',
        ])->assertStatus(422);
    }

    // ─── Logout ─────────────────────────────────────────────────────────────

    /** @test */
    public function an_authenticated_user_can_logout(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/logout')
            ->assertOk()
            ->assertJson(['message' => 'Logged out successfully.']);
    }

    /** @test */
    public function unauthenticated_request_to_me_is_rejected(): void
    {
        $this->getJson('/api/v1/me')->assertUnauthorized();
    }
}
