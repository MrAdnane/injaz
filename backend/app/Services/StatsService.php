<?php

namespace App\Services;

use App\Models\User;
use App\Support\Fruits;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Dashboard statistics — everything computed from the sessions and rewards
 * tables, never faked. All day boundaries use Africa/Casablanca.
 */
class StatsService
{
    public static function forUser(User $user): array
    {
        $today = Carbon::today('Africa/Casablanca');
        $todayString = $today->toDateString();

        $focus = $user->sessions()->where('mode', 'focus');

        $todayMinutes = (int) (clone $focus)->whereDate('started_at', $todayString)->sum('duration_minutes');
        $todaySessions = (clone $focus)->whereDate('started_at', $todayString)->count();
        $totalPoints = RewardService::totalPoints($user);

        $rewards = $user->rewards()->orderBy('unlocked_at', 'desc')->orderBy('id', 'desc')->get();
        $nextFruit = Fruits::nextAfter($totalPoints);

        // Focus minutes + session counts per day, last 7 days including today.
        $weekStart = $today->copy()->subDays(6)->toDateString();
        $perDay = (clone $focus)
            ->select(DB::raw('DATE(started_at) as date'), DB::raw('SUM(duration_minutes) as minutes'), DB::raw('COUNT(*) as sessions'))
            ->whereDate('started_at', '>=', $weekStart)
            ->whereDate('started_at', '<=', $todayString)
            ->groupBy(DB::raw('DATE(started_at)'))
            ->get()
            ->keyBy('date');

        $weekly = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i)->toDateString();
            $row = $perDay->get($date);
            $weekly[] = [
                'date' => $date,
                'minutes' => $row ? (int) $row->minutes : 0,
                'sessions' => $row ? (int) $row->sessions : 0,
            ];
        }

        // Focus minutes per day, last 30 days including today (for the area chart).
        $monthStart = $today->copy()->subDays(29)->toDateString();
        $perDayMonth = (clone $focus)
            ->select(DB::raw('DATE(started_at) as date'), DB::raw('SUM(duration_minutes) as minutes'), DB::raw('COUNT(*) as sessions'))
            ->whereDate('started_at', '>=', $monthStart)
            ->whereDate('started_at', '<=', $todayString)
            ->groupBy(DB::raw('DATE(started_at)'))
            ->get()
            ->keyBy('date');

        $monthly = [];
        for ($i = 29; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i)->toDateString();
            $row = $perDayMonth->get($date);
            $monthly[] = [
                'date' => $date,
                'minutes' => $row ? (int) $row->minutes : 0,
                'sessions' => $row ? (int) $row->sessions : 0,
            ];
        }

        return [
            'today_minutes' => $todayMinutes,
            'today_sessions' => $todaySessions,
            'total_sessions' => (clone $focus)->count(),
            'total_points' => $totalPoints,
            'monthly' => $monthly,
            'habit_completion_rate_7d' => self::habitCompletionRate($user, 7),
            'habit_completion_rate_30d' => self::habitCompletionRate($user, 30),
            'collected_count' => $rewards->count(),
            'next_fruit' => $nextFruit ? [
                'key' => $nextFruit['key'],
                'name_ar' => $nextFruit['name_ar'],
                'name_en' => $nextFruit['name_en'],
                'cost' => $nextFruit['cost'],
            ] : null,
            'next_progress' => $nextFruit ? [
                'current' => $totalPoints,
                'needed' => $nextFruit['cost'],
            ] : [
                'current' => $totalPoints,
                'needed' => $totalPoints,
            ],
            'current_streak' => self::currentStreak($user),
            'longest_streak' => self::longestStreak($user),
            'weekly' => $weekly,
            'recent_rewards' => $rewards->take(3)->map(fn ($reward) => [
                'fruit_key' => $reward->fruit_key,
                'unlocked_at' => $reward->unlocked_at,
            ])->values()->all(),
        ];
    }

    /**
     * Habit completion rate (%) over the last $days days:
     * completed scheduled days / scheduled days. A habit only counts on
     * days it is scheduled (daily = every day, weekly = its weekdays).
     * Returns 0 when nothing was scheduled — never a fake rate.
     */
    public static function habitCompletionRate(User $user, int $days): int
    {
        $today = Carbon::today('Africa/Casablanca');
        $habits = $user->habits()->get();

        if ($habits->isEmpty()) {
            return 0;
        }

        // Completed log dates per habit in the window.
        $logs = $user->habitLogs()
            ->where('completed', true)
            ->whereDate('date', '>=', $today->copy()->subDays($days - 1)->toDateString())
            ->whereDate('date', '<=', $today->toDateString())
            ->get()
            ->groupBy('habit_id');

        $scheduled = 0;
        $completed = 0;

        for ($i = 0; $i < $days; $i++) {
            $day = $today->copy()->subDays($i);
            foreach ($habits as $habit) {
                if (! $habit->isScheduledOn($day)) {
                    continue;
                }
                $scheduled++;
                $doneDates = ($logs->get($habit->id) ?? collect())
                    ->map(fn ($log) => Carbon::parse($log->date)->toDateString())
                    ->all();
                if (in_array($day->toDateString(), $doneDates, true)) {
                    $completed++;
                }
            }
        }

        return $scheduled === 0 ? 0 : (int) round($completed / $scheduled * 100);
    }

    /** Dates (Y-m-d) on which the user completed at least one focus session. */
    public static function focusDates(User $user): array
    {
        return $user->sessions()
            ->where('mode', 'focus')
            ->select(DB::raw('DATE(started_at) as date'))
            ->distinct()
            ->orderBy('date')
            ->pluck('date')
            ->all();
    }

    /** Consecutive days with >= 1 focus session, ending today (or yesterday if today has none yet). */
    public static function currentStreak(User $user): int
    {
        $dates = array_flip(self::focusDates($user));
        $day = Carbon::today('Africa/Casablanca');

        // Today not done yet does not break the streak.
        if (! isset($dates[$day->toDateString()])) {
            $day = $day->copy()->subDay();
        }

        $streak = 0;
        while (isset($dates[$day->toDateString()])) {
            $streak++;
            $day = $day->copy()->subDay();
        }

        return $streak;
    }

    /** Longest run of consecutive days with >= 1 focus session. */
    public static function longestStreak(User $user): int
    {
        $dates = self::focusDates($user);

        if (empty($dates)) {
            return 0;
        }

        $longest = 1;
        $run = 1;
        $previous = Carbon::parse($dates[0]);

        foreach (array_slice($dates, 1) as $date) {
            $current = Carbon::parse($date);

            if ($current->diffInDays($previous) === 1) {
                $run++;
                $longest = max($longest, $run);
            } else {
                $run = 1;
            }

            $previous = $current;
        }

        return $longest;
    }
}
