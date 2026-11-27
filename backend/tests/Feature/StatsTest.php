<?php

namespace Tests\Feature;

use App\Models\Habit;
use App\Models\Session;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StatsTest extends TestCase
{
    use RefreshDatabase;

    private function userWithSessions(): User
    {
        $user = User::factory()->create();
        // Two focus sessions: 25 min today, 10 min yesterday.
        Session::create([
            'user_id' => $user->id, 'session_key' => (string) \Str::uuid(), 'mode' => 'focus',
            'started_at' => Carbon::today('Africa/Casablanca')->addHours(9),
            'ended_at' => Carbon::today('Africa/Casablanca')->addHours(9)->addMinutes(25),
            'duration_minutes' => 25, 'points_earned' => 25,
        ]);
        Session::create([
            'user_id' => $user->id, 'session_key' => (string) \Str::uuid(), 'mode' => 'focus',
            'started_at' => Carbon::yesterday('Africa/Casablanca')->addHours(9),
            'ended_at' => Carbon::yesterday('Africa/Casablanca')->addHours(9)->addMinutes(10),
            'duration_minutes' => 10, 'points_earned' => 10,
        ]);

        return $user;
    }

    public function test_stats_returns_lifetime_sessions_and_30_day_series(): void
    {
        $user = $this->userWithSessions();

        $res = $this->actingAs($user, 'sanctum')->getJson('/api/stats');

        $res->assertOk()
            ->assertJsonPath('today_minutes', 25)
            ->assertJsonPath('total_sessions', 2)
            ->assertJsonPath('total_points', 35)
            ->assertJsonCount(7, 'weekly')
            ->assertJsonCount(30, 'monthly')
            ->assertJsonPath('monthly.29.minutes', 25); // last entry is today
    }

    public function test_habit_completion_rate_counts_only_scheduled_days(): void
    {
        $user = $this->userWithSessions();
        $habit = Habit::create([
            'user_id' => $user->id, 'title' => 'Read', 'frequency' => 'daily',
            'icon' => 'book', 'color' => '#2DD4BF',
        ]);

        // Complete only today: 1 of 7 scheduled days in the last 7 days.
        $this->actingAs($user, 'sanctum')->postJson(
            "/api/habits/{$habit->id}/toggle",
            ['date' => Carbon::today('Africa/Casablanca')->toDateString()]
        )->assertOk();

        $this->actingAs($user, 'sanctum')->getJson('/api/stats')->assertOk()
            ->assertJsonPath('habit_completion_rate_7d', 14); // 1/7 = 14%
    }

    public function test_habit_completion_rate_is_zero_with_no_habits(): void
    {
        $user = $this->userWithSessions();

        $this->actingAs($user, 'sanctum')->getJson('/api/stats')->assertOk()
            ->assertJsonPath('habit_completion_rate_7d', 0)
            ->assertJsonPath('habit_completion_rate_30d', 0);
    }
}
