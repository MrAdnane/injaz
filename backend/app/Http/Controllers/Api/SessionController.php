<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSessionRequest;
use App\Models\Session;
use App\Services\RewardService;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SessionController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'range' => ['sometimes', 'string', 'in:today,7d,30d,all'],
            'mode' => ['sometimes', 'string', 'in:focus,short_break,long_break,all'],
        ]);

        $user = $request->user();
        $query = $user->sessions()->with(['task', 'rewards']);

        $range = $request->query('range', 'all');
        $today = Carbon::today('Africa/Casablanca');

        match ($range) {
            'today' => $query->whereDate('started_at', $today->toDateString()),
            '7d' => $query->whereDate('started_at', '>=', $today->copy()->subDays(6)->toDateString()),
            '30d' => $query->whereDate('started_at', '>=', $today->copy()->subDays(29)->toDateString()),
            default => null,
        };

        $mode = $request->query('mode', 'all');
        if ($mode !== 'all') {
            $query->where('mode', $mode);
        }

        $sessions = $query->orderBy('started_at', 'desc')->orderBy('id', 'desc')->get();

        return response()->json($sessions->map->toPublicArray()->values()->all());
    }

    public function store(StoreSessionRequest $request)
    {
        $user = $request->user();
        $data = $request->validated();

        // Idempotency: same session_key for this user = same result, no new row.
        $existing = $user->sessions()->where('session_key', $data['session_key'])->first();
        if ($existing) {
            return response()->json($this->result($user, $existing), 200);
        }

        try {
            $session = DB::transaction(function () use ($user, $data) {
                // Re-check inside the transaction (two requests racing each other).
                $existing = $user->sessions()->where('session_key', $data['session_key'])->first();
                if ($existing) {
                    return $existing;
                }

                $session = $user->sessions()->create([
                    'session_key' => $data['session_key'],
                    'mode' => $data['mode'],
                    'task_id' => $data['task_id'] ?? null,
                    'started_at' => $data['started_at'],
                    'ended_at' => $data['ended_at'],
                    'duration_minutes' => $data['duration_minutes'],
                    // 1 focus minute = 1 point. Breaks earn 0 points.
                    'points_earned' => $data['mode'] === 'focus' ? (int) $data['duration_minutes'] : 0,
                ]);

                $totalPoints = RewardService::totalPoints($user);
                RewardService::awardForSession($user, $session, $totalPoints);

                return $session;
            });
        } catch (QueryException $e) {
            // Unique-key race: the other request won — return its result instead.
            $existing = $user->sessions()->where('session_key', $data['session_key'])->first();
            if ($existing) {
                return response()->json($this->result($user, $existing), 200);
            }

            throw $e;
        }

        return response()->json($this->result($user, $session), 201);
    }

    private function result($user, Session $session): array
    {
        $session->load(['task', 'rewards']);

        return [
            'session' => $session->toPublicArray(),
            'points_earned' => $session->points_earned,
            'newly_unlocked' => $session->rewards->pluck('fruit_key')->all(),
            'total_points' => RewardService::totalPoints($user),
        ];
    }
}
