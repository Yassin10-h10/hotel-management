<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payments;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentsController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Payments::with('reservation.client')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'reservation_id' => ['required', 'integer', 'exists:reservations,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['required', 'string', 'max:100'],
            'payment_date' => ['required', 'date'],
            'status' => ['sometimes', 'string', 'max:50'],
            'reference' => ['nullable', 'string', 'max:100', 'unique:payments,reference'],
        ]);

        $data['status'] = $data['status'] ?? 'completed';

        $payment = Payments::create($data);

        return response()->json([
            'message' => 'Payment created successfully',
            'payment' => $payment->load('reservation.client'),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(
            Payments::with('reservation.client', 'reservation.room.roomType')->findOrFail($id)
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $payment = Payments::findOrFail($id);

        $data = $request->validate([
            'reservation_id' => ['sometimes', 'integer', 'exists:reservations,id'],
            'amount' => ['sometimes', 'numeric', 'min:0.01'],
            'payment_method' => ['sometimes', 'string', 'max:100'],
            'payment_date' => ['sometimes', 'date'],
            'status' => ['sometimes', 'string', 'max:50'],
            'reference' => [
                'sometimes',
                'nullable',
                'string',
                'max:100',
                Rule::unique('payments', 'reference')->ignore($payment->id),
            ],
        ]);

        $payment->update($data);

        return response()->json([
            'message' => 'Payment updated successfully',
            'payment' => $payment->load('reservation.client'),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $payment = Payments::findOrFail($id);
        $payment->delete();

        return response()->json(['message' => 'Payment deleted successfully']);
    }
}
