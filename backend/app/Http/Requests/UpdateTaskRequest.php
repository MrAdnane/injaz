<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:255'],
            'priority' => ['sometimes', 'string', 'in:low,medium,high'],
            'due_date' => ['nullable', 'date'],
            'completed' => ['sometimes', 'boolean'],
            'habit_id' => [
                'nullable', 'integer',
                Rule::exists('habits', 'id')->where('user_id', $this->user()->id),
            ],
        ];
    }
}
