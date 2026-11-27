<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AccountController extends Controller
{
    /** Delete ALL of the user's data, then the user. Destructive — the frontend asks for typed confirmation first. */
    public function destroy(Request $request)
    {
        $user = $request->user();

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->quoteFavorites()->delete();
            $user->rewards()->delete();
            $user->sessions()->delete();
            $user->habitLogs()->delete();
            $user->tasks()->delete();
            $user->habits()->delete();
            $user->setting()->delete();
            $user->delete();
        });

        return response()->json(['message' => 'Account and all data deleted.']);
    }
}
