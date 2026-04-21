<?php

namespace Tests\Unit;

use App\Models\StudySession;
use PHPUnit\Framework\TestCase;

/**
 * Unit tests for StudySession pure static/instance logic.
 * These tests run without a database — no trait required.
 */
class StudySessionTest extends TestCase
{
    // ─── calculatePoints ────────────────────────────────────────────────────

    /** @test */
    public function it_earns_zero_points_for_zero_seconds(): void
    {
        $this->assertSame(0, StudySession::calculatePoints(0));
    }

    /** @test */
    public function it_earns_zero_points_for_less_than_one_minute(): void
    {
        $this->assertSame(0, StudySession::calculatePoints(59));
    }

    /** @test */
    public function it_earns_one_point_per_complete_minute(): void
    {
        $this->assertSame(1, StudySession::calculatePoints(60));
        $this->assertSame(1, StudySession::calculatePoints(119));
        $this->assertSame(2, StudySession::calculatePoints(120));
    }

    /** @test */
    public function it_earns_sixty_points_for_one_hour(): void
    {
        $this->assertSame(60, StudySession::calculatePoints(3600));
    }

    /** @test */
    public function it_floors_fractional_minutes(): void
    {
        // 90 seconds = 1 complete minute → 1 point
        $this->assertSame(1, StudySession::calculatePoints(90));
    }

    // ─── getFormattedDurationAttribute ──────────────────────────────────────

    /** @test */
    public function it_formats_seconds_only_duration_as_mm_ss(): void
    {
        $session = new StudySession(['duration_seconds' => 45]);
        $this->assertSame('00m 45s', $session->formatted_duration);
    }

    /** @test */
    public function it_formats_minutes_duration_as_mm_ss(): void
    {
        $session = new StudySession(['duration_seconds' => 125]);
        $this->assertSame('02m 05s', $session->formatted_duration);
    }

    /** @test */
    public function it_formats_hours_duration_with_hours_prefix(): void
    {
        $session = new StudySession(['duration_seconds' => 3665]);
        $this->assertSame('01h 01m 05s', $session->formatted_duration);
    }

    // ─── getDurationMinutesAttribute ────────────────────────────────────────

    /** @test */
    public function it_returns_duration_in_whole_minutes(): void
    {
        $session = new StudySession(['duration_seconds' => 150]);
        $this->assertSame(2, $session->duration_minutes);
    }
}
