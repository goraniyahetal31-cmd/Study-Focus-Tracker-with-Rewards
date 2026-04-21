<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudySession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();

        $todayMinutes = (int) ($user->studySessions()
            ->whereDate('started_at', today())
            ->where('status', 'completed')
            ->sum('duration_seconds') / 60);

        $weekMinutes = (int) ($user->studySessions()
            ->whereBetween('started_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->where('status', 'completed')
            ->sum('duration_seconds') / 60);

        $monthMinutes = (int) ($user->studySessions()
            ->whereBetween('started_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->where('status', 'completed')
            ->sum('duration_seconds') / 60);

        $totalSessions = $user->studySessions()->where('status', 'completed')->count();

        $topTopics = $user->studySessions()
            ->where('status', 'completed')
            ->whereNotNull('topic')
            ->selectRaw('topic, COUNT(*) as count, SUM(duration_seconds) as total_seconds')
            ->groupBy('topic')
            ->orderByDesc('total_seconds')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'topic'         => $row->topic,
                'count'         => $row->count,
                'total_minutes' => intdiv($row->total_seconds, 60),
            ]);

        $dailyBreakdown = $user->studySessions()
            ->where('status', 'completed')
            ->whereBetween('started_at', [now()->subDays(6)->startOfDay(), now()->endOfDay()])
            ->selectRaw('DATE(started_at) as date, SUM(duration_seconds) as total_seconds, COUNT(*) as session_count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => [
                'date'          => $row->date,
                'total_minutes' => intdiv($row->total_seconds, 60),
                'session_count' => $row->session_count,
            ]);

        return response()->json([
            'today_minutes'   => $todayMinutes,
            'week_minutes'    => $weekMinutes,
            'month_minutes'   => $monthMinutes,
            'total_sessions'  => $totalSessions,
            'total_points'    => $user->total_points,
            'total_minutes'   => $user->total_study_minutes,
            'streak_days'     => $user->current_streak_days,
            'longest_streak'  => $user->longest_streak_days,
            'top_topics'      => $topTopics,
            'daily_breakdown' => $dailyBreakdown,
        ]);
    }
}
