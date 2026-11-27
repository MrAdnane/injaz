<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class SessionRewardTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        // Drop the guard's cached user so the next request re-authenticates
        // as this user (the guard instance is shared within one test).
        $this->app['auth']->forgetGuards();

        return ['Authorization' => 'Bearer '.$user->createToken('injaz')->plainTextToken];
    }

    private function focusSessionPayload(int $minutes, ?string $key = null): array
    {
        $ended = Carbon::now('Africa/Casablanca');

        return [
            'session_key' => $key ?? (string) Str::uuid(),
            'mode' => 'focus',
            'started_at' => $ended->copy()->subMinutes($minutes)->toDateTimeString(),
            'ended_at' => $ended->toDateTimeString(),
            'duration_minutes' => $minutes,
        ];
    }

    public function test_25_min_focus_unlocks_first_five_fruits(): void
    {
        $user = User::factory()->create();

        $response = $this->postJson('/api/sessions', $this->focusSessionPayload(25), $this->authHeaders($user));

        $response->assertCreated()
            ->assertJsonPath('points_earned', 25)
            ->assertJsonPath('total_points', 25)
            ->assertJsonPath('newly_unlocked', ['olive', 'lemon', 'cucumber', 'pepper', 'tomato']);

        $this->assertDatabaseCount('sessions', 1);
        $this->assertDatabaseCount('rewards', 5);
    }

    public function test_same_session_key_twice_awards_only_once(): void
    {
        $user = User::factory()->create();
        $payload = $this->focusSessionPayload(25);

        $first = $this->postJson('/api/sessions', $payload, $this->authHeaders($user));
        $first->assertCreated()->assertJsonPath('total_points', 25);

        // Same session_key again: same result, no new row, no extra points.
        $second = $this->postJson('/api/sessions', $payload, $this->authHeaders($user));
        $second->assertOk()
            ->assertJsonPath('points_earned', 25)
            ->assertJsonPath('total_points', 25)
            ->assertJsonPath('newly_unlocked', ['olive', 'lemon', 'cucumber', 'pepper', 'tomato']);

        $this->assertDatabaseCount('sessions', 1);
        $this->assertDatabaseCount('rewards', 5);

        $stats = $this->getJson('/api/stats', $this->authHeaders($user));
        $stats->assertJsonPath('total_points', 25);
        $stats->assertJsonPath('collected_count', 5);
    }

    public function test_second_session_brings_total_to_50_and_unlocks_up_to_beetroot(): void
    {
        $user = User::factory()->create();
        $headers = $this->authHeaders($user);

        $this->postJson('/api/sessions', $this->focusSessionPayload(25), $headers)->assertCreated();

        // Cumulative: 25 + 25 = 50 points -> unlocks up to Beetroot (8 of 9).
        $response = $this->postJson('/api/sessions', $this->focusSessionPayload(25), $headers);
        $response->assertCreated()
            ->assertJsonPath('total_points', 50)
            ->assertJsonPath('newly_unlocked', ['carrot', 'avocado', 'beetroot']);

        $this->assertDatabaseCount('rewards', 8);

        $stats = $this->getJson('/api/stats', $headers);
        $stats->assertJsonPath('collected_count', 8);
        $stats->assertJsonPath('next_fruit.key', 'lettuce');
        $stats->assertJsonPath('next_progress.current', 50);
        $stats->assertJsonPath('next_progress.needed', 60);
    }

    public function test_break_session_earns_zero_points_and_unlocks_nothing(): void
    {
        $user = User::factory()->create();
        $headers = $this->authHeaders($user);

        $ended = Carbon::now('Africa/Casablanca');
        $response = $this->postJson('/api/sessions', [
            'session_key' => (string) Str::uuid(),
            'mode' => 'short_break',
            'started_at' => $ended->copy()->subMinutes(5)->toDateTimeString(),
            'ended_at' => $ended->toDateTimeString(),
            'duration_minutes' => 5,
        ], $headers);

        $response->assertCreated()
            ->assertJsonPath('points_earned', 0)
            ->assertJsonPath('total_points', 0)
            ->assertJsonPath('newly_unlocked', []);

        $this->assertDatabaseCount('rewards', 0);
    }

    public function test_second_user_cannot_see_first_users_sessions(): void
    {
        $first = User::factory()->create();
        $second = User::factory()->create();

        $this->postJson('/api/sessions', $this->focusSessionPayload(25), $this->authHeaders($first))
            ->assertCreated();

        $this->getJson('/api/sessions', $this->authHeaders($second))
            ->assertOk()
            ->assertJsonCount(0);

        $this->getJson('/api/sessions', $this->authHeaders($first))
            ->assertOk()
            ->assertJsonCount(1);

        // ...and cannot see the first user's rewards or stats either.
        $this->getJson('/api/rewards', $this->authHeaders($second))->assertOk()->assertJsonCount(0);
        $this->getJson('/api/stats', $this->authHeaders($second))->assertJsonPath('total_points', 0);
    }

    public function test_session_with_another_users_task_is_rejected(): void
    {
        $first = User::factory()->create();
        $second = User::factory()->create();
        $task = $first->tasks()->create(['title' => 'Not yours', 'priority' => 'medium']);

        $payload = $this->focusSessionPayload(25);
        $payload['task_id'] = $task->id;

        $this->postJson('/api/sessions', $payload, $this->authHeaders($second))
            ->assertUnprocessable();
    }

    public function test_history_filters_by_range_and_mode(): void
    {
        $user = User::factory()->create();
        $headers = $this->authHeaders($user);

        $this->postJson('/api/sessions', $this->focusSessionPayload(25), $headers)->assertCreated();

        $this->getJson('/api/sessions?range=today&mode=focus', $headers)->assertOk()->assertJsonCount(1);
        $this->getJson('/api/sessions?mode=short_break', $headers)->assertOk()->assertJsonCount(0);
        $this->getJson('/api/sessions?range=7d', $headers)->assertOk()->assertJsonCount(1);
    }
}
