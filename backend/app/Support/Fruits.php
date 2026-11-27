<?php

namespace App\Support;

class Fruits
{
    /** All 9 fruits in fixed unlock order. */
    public static function all(): array
    {
        return config('fruits');
    }

    public static function keys(): array
    {
        return array_column(self::all(), 'key');
    }

    public static function find(string $key): ?array
    {
        foreach (self::all() as $fruit) {
            if ($fruit['key'] === $key) {
                return $fruit;
            }
        }

        return null;
    }

    /** First fruit whose cost is above $totalPoints, or null when all are unlocked. */
    public static function nextAfter(int $totalPoints): ?array
    {
        foreach (self::all() as $fruit) {
            if ($fruit['cost'] > $totalPoints) {
                return $fruit;
            }
        }

        return null;
    }

    /** Fruits whose cost has been reached at $totalPoints, in unlock order. */
    public static function unlockedAt(int $totalPoints): array
    {
        return array_values(array_filter(
            self::all(),
            fn (array $fruit) => $fruit['cost'] <= $totalPoints
        ));
    }
}
