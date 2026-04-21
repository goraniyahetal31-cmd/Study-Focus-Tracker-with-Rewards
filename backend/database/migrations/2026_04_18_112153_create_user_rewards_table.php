<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_rewards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('reward_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('points_spent')->default(0);
            $table->timestamp('claimed_at');
            $table->timestamps();

            $table->index(['user_id', 'reward_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_rewards');
    }
};
