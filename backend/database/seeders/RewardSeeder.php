<?php

namespace Database\Seeders;

use App\Models\Reward;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RewardSeeder extends Seeder
{
    public function run(): void
    {
        $rewards = [
            // General
            [
                'name'             => 'First Session',
                'description'      => 'Complete your very first study session.',
                'icon'             => '🎯',
                'category'         => 'milestone',
                'points_cost'      => 0,
                'required_minutes' => 1,
                'sort_order'       => 1,
            ],
            [
                'name'             => 'Coffee Break',
                'description'      => 'You\'ve earned a proper coffee break after 30 minutes of focus.',
                'icon'             => '☕',
                'category'         => 'general',
                'points_cost'      => 25,
                'required_minutes' => 0,
                'sort_order'       => 2,
            ],
            [
                'name'             => 'Power Snack',
                'description'      => 'Treat yourself to a healthy snack.',
                'icon'             => '🍎',
                'category'         => 'general',
                'points_cost'      => 50,
                'required_minutes' => 0,
                'sort_order'       => 3,
            ],
            [
                'name'             => 'Social Media 15',
                'description'      => 'A guilt-free 15-minute social media break.',
                'icon'             => '📱',
                'category'         => 'general',
                'points_cost'      => 75,
                'required_minutes' => 0,
                'sort_order'       => 4,
            ],
            // Milestones
            [
                'name'             => 'One Hour Hero',
                'description'      => 'Accumulate 60 minutes of total study time.',
                'icon'             => '⏰',
                'category'         => 'milestone',
                'points_cost'      => 0,
                'required_minutes' => 60,
                'sort_order'       => 10,
            ],
            [
                'name'             => 'Half Day Hustler',
                'description'      => 'Reach 240 minutes of total study time.',
                'icon'             => '💪',
                'category'         => 'milestone',
                'points_cost'      => 0,
                'required_minutes' => 240,
                'sort_order'       => 11,
            ],
            [
                'name'             => 'Study Legend',
                'description'      => 'Accumulate 1,000 minutes of total study time.',
                'icon'             => '🏆',
                'category'         => 'milestone',
                'points_cost'      => 0,
                'required_minutes' => 1000,
                'sort_order'       => 12,
            ],
            // Streak rewards
            [
                'name'             => '3-Day Streak',
                'description'      => 'Study 3 days in a row.',
                'icon'             => '🔥',
                'category'         => 'streak',
                'points_cost'      => 0,
                'required_minutes' => 0,
                'sort_order'       => 20,
            ],
            // Special high-value
            [
                'name'             => 'Movie Night',
                'description'      => 'Watch a full movie guilt-free.',
                'icon'             => '🎬',
                'category'         => 'special',
                'points_cost'      => 200,
                'required_minutes' => 0,
                'sort_order'       => 30,
            ],
            [
                'name'             => 'Game Session',
                'description'      => 'One hour of gaming fully earned.',
                'icon'             => '🎮',
                'category'         => 'special',
                'points_cost'      => 150,
                'required_minutes' => 0,
                'sort_order'       => 31,
            ],
        ];

        foreach ($rewards as $reward) {
            Reward::updateOrCreate(
                ['slug' => Str::slug($reward['name'])],
                array_merge($reward, ['slug' => Str::slug($reward['name'])])
            );
        }
    }
}
