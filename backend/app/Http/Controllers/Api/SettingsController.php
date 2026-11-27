<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(Request $request)
    {
        $setting = $request->user()->setting;

        return response()->json(
            $setting ? $setting->toPublicArray() : Setting::defaults($request->user())
        );
    }

    public function update(UpdateSettingsRequest $request)
    {
        $user = $request->user();

        $setting = $user->setting()->updateOrCreate(
            ['user_id' => $user->id],
            $request->validated()
        );

        return response()->json($setting->fresh()->toPublicArray());
    }
}
