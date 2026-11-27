<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $tasks = $request->user()->tasks()->with('sessions')->orderBy('created_at', 'asc')->get();

        return response()->json($tasks->map->toPublicArray()->values()->all());
    }

    public function store(StoreTaskRequest $request)
    {
        $task = $request->user()->tasks()->create($request->validated());

        return response()->json($task->fresh()->toPublicArray(), 201);
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        $this->authorizeTask($request, $task);

        $task->update($request->validated());

        return response()->json($task->fresh()->toPublicArray());
    }

    public function destroy(Request $request, Task $task)
    {
        $this->authorizeTask($request, $task);

        $task->delete();

        return response()->json(['message' => 'Task deleted.']);
    }

    /** Flip the completed flag. */
    public function toggle(Request $request, Task $task)
    {
        $this->authorizeTask($request, $task);

        $task->update(['completed' => ! $task->completed]);

        return response()->json($task->fresh()->toPublicArray());
    }

    private function authorizeTask(Request $request, Task $task): void
    {
        if ($task->user_id !== $request->user()->id) {
            abort(404);
        }
    }
}
