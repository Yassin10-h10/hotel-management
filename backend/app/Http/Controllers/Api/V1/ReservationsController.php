<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Reservations;
use App\Models\Rooms;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

class ReservationsController extends Controller
{
    private const BLOCKING_STATUSES = ['pending', 'confirmed', 'checked_in'];

    public function myIndex(Request $request): JsonResponse
    {
        $client = $request->user()->client;

        if (! $client) {
            return response()->json([
                'message' => 'This account is not linked to a guest profile. Contact reception to link it.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => Reservations::with(['client.user', 'room.roomType'])
                ->where('client_id', $client->id)
                ->latest('check_in')
                ->get(),
        ]);
    }

    public function storeForCurrentClient(Request $request): JsonResponse
    {
        $client = $request->user()->client;

        if (! $client) {
            return response()->json([
                'message' => 'This account is not linked to a guest profile. Contact reception to link it.',
            ], 422);
        }

        $data = $request->validate([
            'room_id' => ['required', 'integer', 'exists:rooms,id'],
            'check_in' => ['required', 'date', 'after_or_equal:today'],
            'check_out' => ['required', 'date', 'after:check_in'],
            'guests_count' => ['required', 'integer', 'min:1'],
        ]);

        $room = Rooms::with('roomType')->findOrFail($data['room_id']);
        $this->assertCapacity($room, $data['guests_count']);
        $this->assertAvailable($room->id, $data['check_in'], $data['check_out']);

        $data['client_id'] = $client->id;
        $data['nights'] = $this->nights($data['check_in'], $data['check_out']);
        $data['total_amount'] = $this->total($room, $data['nights']);
        $data['status'] = 'pending';

        $reservation = Reservations::create($data);

        return response()->json([
            'message' => 'Reservation request sent successfully.',
            'reservation' => $reservation->load('client.user', 'room.roomType'),
        ], 201);
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Reservations::with(['client', 'room.roomType'])->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'client_id' => ['required', 'integer', 'exists:clients,id'],
            'room_id' => ['required', 'integer', 'exists:rooms,id'],
            'check_in' => ['required', 'date'],
            'check_out' => ['required', 'date', 'after:check_in'],
            'guests_count' => ['required', 'integer', 'min:1'],
            'nights' => ['sometimes', 'integer', 'min:1'],
            'total_amount' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'string', 'max:50'],
        ]);

        $room = Rooms::with('roomType')->findOrFail($data['room_id']);

        $this->assertCapacity($room, $data['guests_count']);
        $this->assertAvailable($data['room_id'], $data['check_in'], $data['check_out']);

        $data['nights'] = $data['nights'] ?? $this->nights($data['check_in'], $data['check_out']);
        $data['total_amount'] = $data['total_amount']
            ?? $this->total($room, $data['nights']);
        $data['status'] = $data['status'] ?? 'pending';

        $reservation = Reservations::create($data);

        return response()->json([
            'message' => 'Reservation created successfully',
            'reservation' => $reservation->load('client', 'room.roomType'),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(
            Reservations::with(['client', 'room.roomType', 'payments', 'factures'])->findOrFail($id)
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $reservation = Reservations::findOrFail($id);

        $data = $request->validate([
            'client_id' => ['sometimes', 'integer', 'exists:clients,id'],
            'room_id' => ['sometimes', 'integer', 'exists:rooms,id'],
            'check_in' => ['sometimes', 'date'],
            'check_out' => ['sometimes', 'date'],
            'guests_count' => ['sometimes', 'integer', 'min:1'],
            'nights' => ['sometimes', 'integer', 'min:1'],
            'total_amount' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'string', 'max:50'],
        ]);

        $roomId = $data['room_id'] ?? $reservation->room_id;
        $checkIn = $data['check_in'] ?? $reservation->check_in->toDateString();
        $checkOut = $data['check_out'] ?? $reservation->check_out->toDateString();
        $guests = $data['guests_count'] ?? $reservation->guests_count;

        if (Carbon::parse($checkOut)->lessThanOrEqualTo(Carbon::parse($checkIn))) {
            throw ValidationException::withMessages([
                'check_out' => ['The check out date must be after the check in date.'],
            ]);
        }

        $room = Rooms::with('roomType')->findOrFail($roomId);

        $this->assertCapacity($room, $guests);
        $this->assertAvailable($roomId, $checkIn, $checkOut, $reservation->id);

        $data['nights'] = $data['nights'] ?? $this->nights($checkIn, $checkOut);
        $data['total_amount'] = $data['total_amount'] ?? $this->total($room, $data['nights']);

        $reservation->update($data);

        return response()->json([
            'message' => 'Reservation updated successfully',
            'reservation' => $reservation->load('client', 'room.roomType'),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $reservation = Reservations::findOrFail($id);

        if ($reservation->payments()->exists() || $reservation->factures()->exists()) {
            return response()->json([
                'message' => 'This reservation has payments or invoices and cannot be deleted.',
            ], 409);
        }

        $reservation->delete();

        return response()->json(['message' => 'Reservation deleted successfully']);
    }

    private function assertCapacity(Rooms $room, int $guests): void
    {
        $capacity = $room->roomType?->capacity ?? 0;

        if ($guests > $capacity) {
            throw ValidationException::withMessages([
                'guests_count' => ["This room type allows at most {$capacity} guests."],
            ]);
        }
    }

    private function assertAvailable(int $roomId, string $checkIn, string $checkOut, ?int $ignoreId = null): void
    {
        $overlaps = Reservations::query()
            ->where('room_id', $roomId)
            ->whereIn('status', self::BLOCKING_STATUSES)
            ->where('check_in', '<', $checkOut)
            ->where('check_out', '>', $checkIn)
            ->when($ignoreId !== null, fn ($query) => $query->where('id', '!=', $ignoreId))
            ->exists();

        if ($overlaps) {
            throw ValidationException::withMessages([
                'room_id' => ['This room is already booked for the selected dates.'],
            ]);
        }
    }

    private function nights(string $checkIn, string $checkOut): int
    {
        return max(1, (int) Carbon::parse($checkIn)->diffInDays(Carbon::parse($checkOut)));
    }

    private function total(Rooms $room, int $nights): float
    {
        return round($nights * (float) ($room->roomType?->base_price ?? 0), 2);
    }
}
