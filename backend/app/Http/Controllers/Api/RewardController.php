<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class RewardController extends Controller
{
    /** All rewards the user has unlocked, in unlock order. */
    public function index(Request $request)
    {
        $rewards = $request->user()->rewards()
            ->orderBy('unlocked_at', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        return response()->json($rewards->map->toPublicArray()->values()->all());
    }

    /** Same list, newest first (reward history). */
    public function history(Request $request)
    {
        $rewards = $request->user()->rewards()
            ->orderBy('unlocked_at', 'desc')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json($rewards->map->toPublicArray()->values()->all());
    }
}
