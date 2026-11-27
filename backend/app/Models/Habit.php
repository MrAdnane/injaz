<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Habit extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'frequency',
        'weekdays',
        'icon',
        'color',
        'reminder_time',
    ];

    protected function casts(): array
    {
        return [
            'weekdays' => 'array',
            'reminder_time' => 'string',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(HabitLog::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /** Is this habit scheduled on the given day? Daily habits are always scheduled. */
    public function isScheduledOn(Carbon $day): bool
    {
        if ($this->frequency !== 'weekly') {
            return true;
        }

        // No weekdays set = every day.
        if (empty($this->weekdays)) {
            return true;
        }

        // Carbon dayOfWeek: 0 (Sun) .. 6 (Sat), same as the stored values.
        return in_array($day->dayOfWeek, $this->weekdays, true);
    }

    public function completedOn(Carbon $day): bool
    {
        // whereDate: the "date" cast stores "Y-m-d 00:00:00" in SQLite,
        // so a plain where('date', 'Y-m-d') would never match.
        return $this->logs()
            ->whereDate('date', $day->toDateString())
            ->where('completed', true)
            ->exists();
    }

    /**
     * Consecutive scheduled days completed, counting back from today
     * (Africa/Casablanca). A missed scheduled day breaks the streak.
     * Today not being done yet does not break it — the day is not over.
     * Unscheduled days (weekly habits) are skipped, not counted.
     */
    public function currentStreak(): int
    {
        $completed = $this->logs()
            ->where('completed', true)
            ->pluck('date')
            ->map(fn ($date) => Carbon::parse($date)->toDateString())
            ->flip();

        $day = Carbon::today('Africa/Casablanca');
        $streak = 0;
        $todayGraceUsed = false;

        // Safety cap: a streak can never exceed the number of logged days + 1.
        for ($i = 0; $i < 3700; $i++) {
            if ($this->isScheduledOn($day)) {
                if (isset($completed[$day->toDateString()])) {
                    $streak++;
                } elseif (! $todayGraceUsed && $day->isToday()) {
                    $todayGraceUsed = true; // today not done yet — keep counting from yesterday
                } else {
                    break;
                }
            }

            $day = $day->copy()->subDay();
        }

        return $streak;
    }

    public function toPublicArray(): array
    {
        $today = Carbon::today('Africa/Casablanca');

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'frequency' => $this->frequency,
            'weekdays' => $this->weekdays,
            'icon' => $this->icon,
            'color' => $this->color,
            'reminder_time' => $this->reminder_time ? substr($this->reminder_time, 0, 5) : null,
            'completed_today' => $this->completedOn($today),
            'current_streak' => $this->currentStreak(),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
