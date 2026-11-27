<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Setting extends Model
{
    protected $fillable = [
        'user_id',
        'focus_minutes',
        'short_break_minutes',
        'long_break_minutes',
        'long_break_interval',
        'auto_transition',
        'sound',
        'volume',
        'sound_enabled',
        'notifications_enabled',
        'daily_goal_minutes',
        'language',
        'theme',
    ];

    protected function casts(): array
    {
        return [
            'auto_transition' => 'boolean',
            'sound_enabled' => 'boolean',
            'notifications_enabled' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Default values for a user who has never saved settings. */
    public static function defaults(User $user): array
    {
        return [
            'focus_minutes' => 25,
            'short_break_minutes' => 5,
            'long_break_minutes' => 15,
            'long_break_interval' => 4,
            'auto_transition' => false,
            'sound' => 'bell',
            'volume' => 80,
            'sound_enabled' => true,
            'notifications_enabled' => false,
            'daily_goal_minutes' => 120,
            'language' => 'ar',
            'theme' => 'dark',
            'display_name' => $user->name,
        ];
    }

    /** Stored values merged over the defaults (display_name always comes from the user). */
    public function toPublicArray(): array
    {
        return array_merge(self::defaults($this->user), $this->only([
            'focus_minutes',
            'short_break_minutes',
            'long_break_minutes',
            'long_break_interval',
            'auto_transition',
            'sound',
            'volume',
            'sound_enabled',
            'notifications_enabled',
            'daily_goal_minutes',
            'language',
            'theme',
        ]));
    }
}
