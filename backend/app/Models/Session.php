<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Session extends Model
{
    protected $fillable = [
        'user_id',
        'session_key',
        'mode',
        'task_id',
        'started_at',
        'ended_at',
        'duration_minutes',
        'points_earned',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /** Rewards this session unlocked (usually 0, up to 9 on a big first session). */
    public function rewards(): HasMany
    {
        return $this->hasMany(Reward::class);
    }

    public function toPublicArray(): array
    {
        $rewardKeys = $this->rewards()->pluck('fruit_key')->all();

        return [
            'id' => $this->id,
            'session_key' => $this->session_key,
            'mode' => $this->mode,
            'task_id' => $this->task_id,
            'task_title' => $this->task?->title,
            'started_at' => $this->started_at,
            'ended_at' => $this->ended_at,
            'duration_minutes' => $this->duration_minutes,
            'points_earned' => $this->points_earned,
            'reward_fruit_key' => $rewardKeys[0] ?? null,
            'reward_fruit_keys' => $rewardKeys,
            'created_at' => $this->created_at,
        ];
    }
}
