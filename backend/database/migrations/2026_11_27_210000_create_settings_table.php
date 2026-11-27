<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->integer('focus_minutes')->default(25);
            $table->integer('short_break_minutes')->default(5);
            $table->integer('long_break_minutes')->default(15);
            $table->integer('long_break_interval')->default(4);
            $table->boolean('auto_transition')->default(false);
            $table->string('sound')->default('bell');
            $table->integer('volume')->default(80);
            $table->boolean('sound_enabled')->default(true);
            $table->boolean('notifications_enabled')->default(false);
            $table->integer('daily_goal_minutes')->default(120);
            $table->string('language', 5)->default('ar');
            $table->string('theme', 10)->default('dark');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
