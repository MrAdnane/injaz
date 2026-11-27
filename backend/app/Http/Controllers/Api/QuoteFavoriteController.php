<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class QuoteFavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()->quoteFavorites()->orderBy('created_at', 'asc')->get();

        return response()->json(
            $favorites->map(fn ($favorite) => ['quote_id' => $favorite->quote_id])->values()->all()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'quote_id' => ['required', 'string', 'max:255'],
        ]);

        $favorite = $request->user()->quoteFavorites()->firstOrCreate([
            'quote_id' => $request->input('quote_id'),
        ]);

        return response()->json(['quote_id' => $favorite->quote_id], 201);
    }

    public function destroy(Request $request, string $quoteId)
    {
        $request->user()->quoteFavorites()->where('quote_id', $quoteId)->delete();

        return response()->json(['message' => 'Removed from favourites.']);
    }
}
