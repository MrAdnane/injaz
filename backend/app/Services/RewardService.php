<?php

namespace App\Services;

use App\Models\Reward;
use App\Models\Session;
use App\Models\User;
use App\Support\Fruits;

/**
 * The reward rule, in one place:
 * 1 focus minute = 1 point, breaks = 0 points. Points are never spent —
 * the lifetime total only grows. When the total first reaches a fruit's
 * cost, that fruit unlocks automatically, in the fixed order, once only.
 */
class RewardService
{
    /** Lifetime total points for a user (derived from sessions, never stored). */
    public static function totalPoints(User $user): int
    {
        return (int) $user->sessions()->sum('points_earned');
    }

    /**
     * Unlock every fruit whose cost has been reached and is not yet unlocked.
     * Must be called inside the same DB transaction as the session insert.
     *
     * @return string[] keys of the fruits unlocked by this call, in fixed order
     */
    public static function awardForSession(User $user, Session $session, int $totalPoints): array
    {
        $alreadyUnlocked = $user->rewards()->pluck('fruit_key')->all();
        $newlyUnlocked = [];

        foreach (Fruits::unlockedAt($totalPoints) as $fruit) {
            if (in_array($fruit['key'], $alreadyUnlocked, true)) {
                continue;
            }

            Reward::create([
                'user_id' => $user->id,
                'fruit_key' => $fruit['key'],
                'unlocked_at' => now('Africa/Casablanca'),
                'points_at_unlock' => $totalPoints,
                'session_id' => $session->id,
            ]);

            $newlyUnlocked[] = $fruit['key'];
        }

        return $newlyUnlocked;
    }
}
