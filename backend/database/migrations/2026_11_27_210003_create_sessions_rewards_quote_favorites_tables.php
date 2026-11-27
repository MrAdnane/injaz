<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Pomodoro sessions. "session_key" is the client-generated UUID
        // (created when the timer starts) and is the idempotency key:
        // posting the same key twice must never create a second row.
        Schema::create('sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->uuid('session_key')->unique();
            $table->string('mode')->default('focus'); // focus | short_break | long_break
            $table->foreignId('task_id')->nullable()->constrained()->nullOnDelete();
            $table->dateTime('started_at');
            $table->dateTime('ended_at');
            $table->integer('duration_minutes');
            $table->integer('points_earned')->default(0);
            $table->timestamps();
        });

        Schema::create('rewards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('fruit_key');
            $table->dateTime('unlocked_at');
            $table->integer('points_at_unlock');
            $table->foreignId('session_id')->nullable()->constrained('sessions')->nullOnDelete();
            $table->timestamps();
            $table->unique(['user_id', 'fruit_key']);
        });

        Schema::create('quote_favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('quote_id');
            $table->timestamps();
            $table->unique(['user_id', 'quote_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_favorites');
        Schema::dropIfExists('rewards');
        Schema::dropIfExists('sessions');
    }
};
