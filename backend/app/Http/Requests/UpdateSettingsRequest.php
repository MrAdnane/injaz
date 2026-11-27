<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'focus_minutes' => ['sometimes', 'integer', 'min:5', 'max:120'],
            'short_break_minutes' => ['sometimes', 'integer', 'min:1', 'max:30'],
            'long_break_minutes' => ['sometimes', 'integer', 'min:5', 'max:60'],
            'long_break_interval' => ['sometimes', 'integer', 'min:2', 'max:6'],
            'auto_transition' => ['sometimes', 'boolean'],
            'sound' => ['sometimes', 'string', 'in:bell,chime,gong'],
            'volume' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'sound_enabled' => ['sometimes', 'boolean'],
            'notifications_enabled' => ['sometimes', 'boolean'],
            'daily_goal_minutes' => ['sometimes', 'integer', 'min:30', 'max:480'],
            'language' => ['sometimes', 'string', 'in:ar,en'],
            'theme' => ['sometimes', 'string', 'in:dark,light,system'],
        ];
    }
}
