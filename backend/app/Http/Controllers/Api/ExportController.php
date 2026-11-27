<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    /** CSV of the user's sessions: date, mode, start, end, duration, task, points. */
    public function sessionsCsv(Request $request): StreamedResponse
    {
        $user = $request->user();
        $sessions = $user->sessions()->with('task')->orderBy('started_at', 'asc')->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="injaz-sessions.csv"',
        ];

        return response()->stream(function () use ($sessions) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['date', 'mode', 'start', 'end', 'duration', 'task', 'points']);

            foreach ($sessions as $session) {
                fputcsv($handle, [
                    Carbon::parse($session->started_at)->timezone('Africa/Casablanca')->toDateString(),
                    $session->mode,
                    Carbon::parse($session->started_at)->timezone('Africa/Casablanca')->toDateTimeString(),
                    Carbon::parse($session->ended_at)->timezone('Africa/Casablanca')->toDateTimeString(),
                    $session->duration_minutes,
                    $session->task?->title ?? '',
                    $session->points_earned,
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }

    /** Full JSON export of everything the user owns. */
    public function allJson(Request $request)
    {
        $user = $request->user();
        $setting = $user->setting;

        return response()->json([
            'user' => $user->toPublicArray(),
            'settings' => $setting ? $setting->toPublicArray() : Setting::defaults($user),
            'habits' => $user->habits()->get()->map->toPublicArray()->values()->all(),
            'habit_logs' => $user->habitLogs()->orderBy('date', 'asc')->get()->map(fn ($log) => [
                'habit_id' => $log->habit_id,
                'date' => $log->date->toDateString(),
                'completed' => $log->completed,
            ])->values()->all(),
            'tasks' => $user->tasks()->get()->map->toPublicArray()->values()->all(),
            'sessions' => $user->sessions()->with(['task', 'rewards'])->orderBy('started_at', 'asc')->get()->map->toPublicArray()->values()->all(),
            'rewards' => $user->rewards()->orderBy('unlocked_at', 'asc')->get()->map->toPublicArray()->values()->all(),
            'quote_favorites' => $user->quoteFavorites()->get()->map(fn ($favorite) => ['quote_id' => $favorite->quote_id])->values()->all(),
        ]);
    }
}
