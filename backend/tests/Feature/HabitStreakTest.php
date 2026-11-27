<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HabitStreakTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('injaz')->plainTextToken];
    }

    private function createHabit(User $user, array $overrides = []): array
    {
        $response = $this->postJson('/api/habits', array_merge([
            'title' => 'Read',
            'frequency' => 'daily',
        ], $overrides), $this->authHeaders($user));

        $response->assertCreated();

        return [$response->json('id'), $this->authHeaders($user)];
    }

    private function toggle(array $headers, int $habitId, string $date): void
    {
        $this->postJson("/api/habits/{$habitId}/toggle", ['date' => $date], $headers)
            ->assertOk()
            ->assertJsonPath('completed', true);
    }

    public function test_three_consecutive_days_gives_streak_of_three(): void
    {
        $user = User::factory()->create();
        [$habitId, $headers] = $this->createHabit($user);

        $today = Carbon::today('Africa/Casablanca');
        $this->toggle($headers, $habitId, $today->toDateString());
        $this->toggle($headers, $habitId, $today->copy()->subDay()->toDateString());
        $this->toggle($headers, $habitId, $today->copy()->subDays(2)->toDateString());

        $this->getJson('/api/habits', $headers)
            ->assertOk()
            ->assertJsonPath('0.current_streak', 3)
            ->assertJsonPath('0.completed_today', true);
    }

    public function test_missed_day_breaks_the_streak(): void
    {
        $user = User::factory()->create();
        [$habitId, $headers] = $this->createHabit($user);

        $today = Carbon::today('Africa/Casablanca');
        // Today done, yesterday missed, day before done -> streak is 1, not 3.
        $this->toggle($headers, $habitId, $today->toDateString());
        $this->toggle($headers, $habitId, $today->copy()->subDays(2)->toDateString());

        $this->getJson('/api/habits', $headers)
            ->assertOk()
            ->assertJsonPath('0.current_streak', 1);
    }

    public function test_toggle_twice_uncompletes(): void
    {
        $user = User::factory()->create();
        [$habitId, $headers] = $this->createHabit($user);

        $today = Carbon::today('Africa/Casablanca')->toDateString();

        $this->postJson("/api/habits/{$habitId}/toggle", ['date' => $today], $headers)
            ->assertOk()->assertJsonPath('completed', true);

        $this->postJson("/api/habits/{$habitId}/toggle", ['date' => $today], $headers)
            ->assertOk()->assertJsonPath('completed', false);

        $this->getJson('/api/habits', $headers)
            ->assertOk()
            ->assertJsonPath('0.completed_today', false)
            ->assertJsonPath('0.current_streak', 0);
    }

    public function test_weekly_habit_only_counts_scheduled_days(): void
    {
        $user = User::factory()->create();

        // Scheduled on Mondays only (Carbon dayOfWeek: 1 = Monday).
        [$habitId, $headers] = $this->createHabit($user, [
            'frequency' => 'weekly',
            'weekdays' => [1],
        ]);

        // This week's Monday and last week's Monday.
        $monday = Carbon::today('Africa/Casablanca')->startOfWeek(Carbon::MONDAY);
        $lastMonday = $monday->copy()->subWeek();

        $this->toggle($headers, $habitId, $monday->toDateString());
        $this->toggle($headers, $habitId, $lastMonday->toDateString());

        // The 6 unscheduled days between the two Mondays do not break the streak.
        $this->getJson('/api/habits', $headers)
            ->assertOk()
            ->assertJsonPath('0.current_streak', 2);
    }

    public function test_weekly_habit_missed_scheduled_day_breaks_streak(): void
    {
        $user = User::factory()->create();

        [$habitId, $headers] = $this->createHabit($user, [
            'frequency' => 'weekly',
            'weekdays' => [1],
        ]);

        $monday = Carbon::today('Africa/Casablanca')->startOfWeek(Carbon::MONDAY);
        $twoMondaysAgo = $monday->copy()->subWeeks(2);

        // This Monday done, last Monday missed, two Mondays ago done -> streak 1.
        $this->toggle($headers, $habitId, $monday->toDateString());
        $this->toggle($headers, $habitId, $twoMondaysAgo->toDateString());

        $this->getJson('/api/habits', $headers)
            ->assertOk()
            ->assertJsonPath('0.current_streak', 1);
    }

    public function test_calendar_returns_month_logs(): void
    {
        $user = User::factory()->create();
        [$habitId, $headers] = $this->createHabit($user);

        $today = Carbon::today('Africa/Casablanca');
        $this->toggle($headers, $habitId, $today->toDateString());

        $this->getJson('/api/habits/calendar?month='.$today->format('Y-m'), $headers)
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.habit_id', $habitId)
            ->assertJsonPath('0.date', $today->toDateString())
            ->assertJsonPath('0.completed', true);
    }
}
