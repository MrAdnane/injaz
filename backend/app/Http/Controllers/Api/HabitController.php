<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Models\Habit;
use App\Models\HabitLog;
use Carbon\Carbon;
use Illuminate\Http\Request;

class HabitController extends Controller
{
    public function index(Request $request)
    {
        $habits = $request->user()->habits()->orderBy('created_at', 'asc')->get();

        return response()->json($habits->map->toPublicArray()->values()->all());
    }

    public function store(StoreHabitRequest $request)
    {
        $habit = $request->user()->habits()->create($request->validated());

        return response()->json($habit->fresh()->toPublicArray(), 201);
    }

    public function update(UpdateHabitRequest $request, Habit $habit)
    {
        $this->authorizeHabit($request, $habit);

        $habit->update($request->validated());

        return response()->json($habit->fresh()->toPublicArray());
    }

    public function destroy(Request $request, Habit $habit)
    {
        $this->authorizeHabit($request, $habit);

        $habit->delete();

        return response()->json(['message' => 'Habit deleted.']);
    }

    /** Toggle completion for one date (default: today, Africa/Casablanca). */
    public function toggle(Request $request, Habit $habit)
    {
        $this->authorizeHabit($request, $habit);

        $request->validate([
            'date' => ['sometimes', 'date_format:Y-m-d'],
        ]);

        $date = $request->input('date', Carbon::today('Africa/Casablanca')->toDateString());

        // whereDate: the "date" cast stores "Y-m-d 00:00:00" in SQLite,
        // so firstOrNew(['date' => $date]) would never find the existing row.
        $log = HabitLog::where('habit_id', $habit->id)
            ->whereDate('date', $date)
            ->first();

        if ($log) {
            // Existing row: flip it.
            $log->completed = ! $log->completed;
        } else {
            // New row: completed.
            $log = new HabitLog([
                'habit_id' => $habit->id,
                'user_id' => $request->user()->id,
                'date' => $date,
                'completed' => true,
            ]);
        }

        $log->save();

        return response()->json([
            'habit_id' => $habit->id,
            'date' => $date,
            'completed' => $log->completed,
        ]);
    }

    /** All habit completions for one month: ?month=YYYY-MM */
    public function calendar(Request $request)
    {
        $request->validate([
            'month' => ['required', 'regex:/^\d{4}-\d{2}$/'],
        ]);

        $start = Carbon::createFromFormat('Y-m', $request->query('month'), 'Africa/Casablanca')->startOfMonth();
        $end = $start->copy()->endOfMonth();

        $logs = $request->user()->habitLogs()
            ->whereDate('date', '>=', $start->toDateString())
            ->whereDate('date', '<=', $end->toDateString())
            ->orderBy('date', 'asc')
            ->get();

        return response()->json($logs->map(fn (HabitLog $log) => [
            'habit_id' => $log->habit_id,
            'date' => $log->date->toDateString(),
            'completed' => $log->completed,
        ])->values()->all());
    }

    /** Habits are always scoped to the owner — never another user's rows. */
    private function authorizeHabit(Request $request, Habit $habit): void
    {
        if ($habit->user_id !== $request->user()->id) {
            abort(404);
        }
    }
}
