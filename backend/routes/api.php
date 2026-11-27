<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\HabitController;
use App\Http\Controllers\Api\QuoteFavoriteController;
use App\Http\Controllers\Api\RewardController;
use App\Http\Controllers\Api\SessionController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\TaskController;
use Illuminate\Support\Facades\Route;

// Public
Route::get('/health', fn () => response()->json(['status' => 'ok']));
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Sanctum Bearer token auth. No cookies required for the React app.
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/settings', [SettingsController::class, 'show']);
    Route::put('/settings', [SettingsController::class, 'update']);

    Route::get('/stats', [StatsController::class, 'show']);

    Route::get('/sessions', [SessionController::class, 'index']);
    Route::post('/sessions', [SessionController::class, 'store']);

    Route::get('/rewards', [RewardController::class, 'index']);
    Route::get('/rewards/history', [RewardController::class, 'history']);

    Route::get('/habits', [HabitController::class, 'index']);
    Route::post('/habits', [HabitController::class, 'store']);
    Route::put('/habits/{habit}', [HabitController::class, 'update']);
    Route::delete('/habits/{habit}', [HabitController::class, 'destroy']);
    Route::post('/habits/{habit}/toggle', [HabitController::class, 'toggle']);
    Route::get('/habits/calendar', [HabitController::class, 'calendar']);

    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store']);
    Route::put('/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
    Route::patch('/tasks/{task}/toggle', [TaskController::class, 'toggle']);

    Route::get('/quote-favorites', [QuoteFavoriteController::class, 'index']);
    Route::post('/quote-favorites', [QuoteFavoriteController::class, 'store']);
    Route::delete('/quote-favorites/{quoteId}', [QuoteFavoriteController::class, 'destroy']);

    Route::get('/export/sessions.csv', [ExportController::class, 'sessionsCsv']);
    Route::get('/export/all.json', [ExportController::class, 'allJson']);

    Route::delete('/account', [AccountController::class, 'destroy']);
});
