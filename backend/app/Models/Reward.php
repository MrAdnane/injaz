<?php

namespace App\Models;

use App\Support\Fruits;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reward extends Model
{
    protected $fillable = [
        'user_id',
        'fruit_key',
        'unlocked_at',
        'points_at_unlock',
        'session_id',
    ];

    protected function casts(): array
    {
        return [
            'unlocked_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(Session::class);
    }

    public function toPublicArray(): array
    {
        $fruit = Fruits::find($this->fruit_key);

        return [
            'fruit_key' => $this->fruit_key,
            'name_en' => $fruit['name_en'] ?? null,
            'name_ar' => $fruit['name_ar'] ?? null,
            'cost' => $fruit['cost'] ?? null,
            'unlocked_at' => $this->unlocked_at,
            'points_at_unlock' => $this->points_at_unlock,
            'session_id' => $this->session_id,
        ];
    }
}
