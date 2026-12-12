<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Rooms;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoomsController extends Controller
{
    private const STATUSES = ['available', 'occupied', 'maintenance', 'out_of_service'];

    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Rooms::with('roomType')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'room_type_id' => ['required', 'integer', 'exists:room_types,id'],
            'room_number' => ['required', 'string', 'max:20', 'unique:rooms,room_number'],
            'floor' => ['required', 'integer', 'min:0'],
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'description' => ['nullable', 'string'],
        ]);

        $room = Rooms::create($data);

        return response()->json([
            'message' => 'Room created successfully',
            'room' => $room->load('roomType'),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(
            Rooms::with('roomType', 'reservations.client')->findOrFail($id)
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $room = Rooms::findOrFail($id);

        $data = $request->validate([
            'room_type_id' => ['sometimes', 'integer', 'exists:room_types,id'],
            'room_number' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                Rule::unique('rooms', 'room_number')->ignore($room->id),
            ],
            'floor' => ['sometimes', 'integer', 'min:0'],
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'description' => ['sometimes', 'nullable', 'string'],
        ]);

        $room->update($data);

        return response()->json([
            'message' => 'Room updated successfully',
            'room' => $room->load('roomType'),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $room = Rooms::findOrFail($id);

        if ($room->reservations()->exists()) {
            return response()->json([
                'message' => 'This room has reservations and cannot be deleted.',
            ], 409);
        }

        $room->delete();

        return response()->json(['message' => 'Room deleted successfully']);
    }
}
