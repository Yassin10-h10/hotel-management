<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\RoomTypes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoomTypesController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => RoomTypes::withCount('rooms')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:room_types,name'],
            'description' => ['nullable', 'string'],
            'capacity' => ['required', 'integer', 'min:1', 'max:20'],
            'base_price' => ['required', 'numeric', 'min:0'],
        ]);

        $roomType = RoomTypes::create($data);

        return response()->json([
            'message' => 'Room type created successfully',
            'room_type' => $roomType,
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(
            RoomTypes::with('rooms')->findOrFail($id)
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $roomType = RoomTypes::findOrFail($id);

        $data = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                Rule::unique('room_types', 'name')->ignore($roomType->id),
            ],
            'description' => ['sometimes', 'nullable', 'string'],
            'capacity' => ['sometimes', 'integer', 'min:1', 'max:20'],
            'base_price' => ['sometimes', 'numeric', 'min:0'],
        ]);

        $roomType->update($data);

        return response()->json([
            'message' => 'Room type updated successfully',
            'room_type' => $roomType,
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $roomType = RoomTypes::findOrFail($id);

        if ($roomType->rooms()->exists()) {
            return response()->json([
                'message' => 'This room type is used by existing rooms and cannot be deleted.',
            ], 409);
        }

        $roomType->delete();

        return response()->json(['message' => 'Room type deleted successfully']);
    }
}
