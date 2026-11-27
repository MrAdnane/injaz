<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StatsService;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function show(Request $request)
    {
        return response()->json(StatsService::forUser($request->user()));
    }
}
