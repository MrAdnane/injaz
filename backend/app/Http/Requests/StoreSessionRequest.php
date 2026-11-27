<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSessionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'session_key' => ['required', 'uuid'],
            'mode' => ['required', 'string', 'in:focus,short_break,long_break'],
            'task_id' => [
                'nullable', 'integer',
                Rule::exists('tasks', 'id')->where('user_id', $this->user()->id),
            ],
            'started_at' => ['required', 'date'],
            'ended_at' => ['required', 'date', 'after:started_at'],
            'duration_minutes' => ['required', 'integer', 'min:1'],
        ];
    }
}
