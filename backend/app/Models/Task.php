<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    protected $fillable = [
        'user_id',
        'habit_id',
        'title',
        'priority',
        'due_date',
        'completed',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'completed' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function habit(): BelongsTo
    {
        return $this->belongsTo(Habit::class);
    }

    /** Focus sessions linked to this task. */
    public function sessions(): HasMany
    {
        return $this->hasMany(Session::class);
    }

    /** Total focus minutes spent on this task (real data, from sessions). */
    public function focusMinutes(): int
    {
        return (int) $this->sessions()
            ->where('mode', 'focus')
            ->sum('duration_minutes');
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'habit_id' => $this->habit_id,
            'title' => $this->title,
            'priority' => $this->priority,
            'due_date' => $this->due_date?->toDateString(),
            'completed' => $this->completed,
            'focus_minutes' => $this->focusMinutes(),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
