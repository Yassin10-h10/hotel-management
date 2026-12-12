<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Clients;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientsController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Clients::with('user')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:255'],
            'identity_type' => ['required', Rule::in(['CIN', 'Passport', 'Resident_Card'])],
            'identity_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('clients')->where(
                    fn ($query) => $query->where('identity_type', $request->input('identity_type'))
                ),
            ],
        ]);

        $client = Clients::create($data);

        return response()->json([
            'message' => 'Client created successfully',
            'client' => $client->load('user'),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(
            Clients::with('user', 'reservations.room.roomType')->findOrFail($id)
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $client = Clients::findOrFail($id);

        $data = $request->validate([
            'user_id' => ['sometimes', 'nullable', 'integer', 'exists:users,id'],
            'first_name' => ['sometimes', 'required', 'string', 'max:100'],
            'last_name' => ['sometimes', 'required', 'string', 'max:100'],
            'phone' => ['sometimes', 'required', 'string', 'max:30'],
            'address' => ['sometimes', 'nullable', 'string', 'max:255'],
            'identity_type' => ['sometimes', 'required', Rule::in(['CIN', 'Passport', 'Resident_Card'])],
            'identity_number' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('clients')
                    ->where(fn ($query) => $query->where(
                        'identity_type',
                        $request->input('identity_type', $client->identity_type)
                    ))
                    ->ignore($client->id),
            ],
        ]);

        $client->update($data);

        return response()->json([
            'message' => 'Client updated successfully',
            'client' => $client->load('user'),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $client = Clients::findOrFail($id);

        if ($client->reservations()->exists()) {
            return response()->json([
                'message' => 'This client has reservations and cannot be deleted.',
            ], 409);
        }

        $client->delete();

        return response()->json(['message' => 'Client deleted successfully']);
    }
}
