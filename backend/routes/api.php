<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RewardController;
use App\Http\Controllers\Api\SessionController;
use App\Http\Controllers\Api\StatsController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes – Study Focus Tracker
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // Health check (unauthenticated)
    Route::get('health', fn () => response()->json(['status' => 'ok', 'timestamp' => now()]));

    // Auth (public)
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login',    [AuthController::class, 'login']);

    // Authenticated routes
    Route::middleware('auth:sanctum')->group(function () {

        // Auth
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me',      [AuthController::class, 'me']);

        // Study sessions
        Route::get('sessions/active', [SessionController::class, 'active']);
        Route::apiResource('sessions', SessionController::class);

        // Rewards
        Route::get('rewards',               [RewardController::class, 'index']);
        Route::post('rewards/{reward}/claim', [RewardController::class, 'claim']);
        Route::get('my-rewards',            [RewardController::class, 'myClaims']);

        // Stats / dashboard
        Route::get('stats', [StatsController::class, 'summary']);
    });
});
