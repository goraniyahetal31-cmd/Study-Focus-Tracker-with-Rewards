<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * Tests for the points calculation rule in isolation — no framework needed.
 * Mirrors what SessionService::complete() calls internally.
 */
class PointsCalculationTest extends TestCase
{
    private function calculate(int $seconds): int
    {
        return intdiv($seconds, 60);
    }

    /** @test */
    public function zero_seconds_yields_zero_points(): void
    {
        $this->assertSame(0, $this->calculate(0));
    }

    /** @test */
    public function fifty_nine_seconds_yields_zero_points(): void
    {
        $this->assertSame(0, $this->calculate(59));
    }

    /** @test */
    public function sixty_seconds_yields_one_point(): void
    {
        $this->assertSame(1, $this->calculate(60));
    }

    /** @test */
    public function thirty_minutes_yields_thirty_points(): void
    {
        $this->assertSame(30, $this->calculate(1800));
    }

    /** @test */
    public function one_hour_yields_sixty_points(): void
    {
        $this->assertSame(60, $this->calculate(3600));
    }

    /** @test */
    public function calculation_always_floors_partial_minutes(): void
    {
        // 3601 seconds = 60 minutes and 1 second → 60 points, not 61
        $this->assertSame(60, $this->calculate(3601));
    }

    /** @test */
    public function two_hours_yields_one_hundred_twenty_points(): void
    {
        $this->assertSame(120, $this->calculate(7200));
    }
}
