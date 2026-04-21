<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedInteger('total_points')->default(0)->after('email');
            $table->unsignedInteger('total_study_minutes')->default(0)->after('total_points');
            $table->unsignedInteger('current_streak_days')->default(0)->after('total_study_minutes');
            $table->unsignedInteger('longest_streak_days')->default(0)->after('current_streak_days');
            $table->date('last_study_date')->nullable()->after('longest_streak_days');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'total_points',
                'total_study_minutes',
                'current_streak_days',
                'longest_streak_days',
                'last_study_date',
            ]);
        });
    }
};
