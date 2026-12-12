<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Facture;
use App\Models\Reservations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FactureController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Facture::with('reservation.client')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'reservation_id' => ['required', 'integer', 'exists:reservations,id'],
            'invoice_number' => ['sometimes', 'string', 'max:100', 'unique:factures,invoice_number'],
            'issue_date' => ['sometimes', 'date'],
            'subtotal' => ['sometimes', 'numeric', 'min:0'],
            'tax_amount' => ['sometimes', 'numeric', 'min:0'],
            'total_amount' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'string', 'max:50'],
        ]);

        $reservation = Reservations::findOrFail($data['reservation_id']);

        $subtotal = $data['subtotal'] ?? (float) $reservation->total_amount;
        $tax = $data['tax_amount'] ?? 0;

        $data['invoice_number'] = $data['invoice_number'] ?? $this->nextInvoiceNumber();
        $data['issue_date'] = $data['issue_date'] ?? now()->toDateString();
        $data['subtotal'] = $subtotal;
        $data['tax_amount'] = $tax;
        $data['total_amount'] = $data['total_amount'] ?? round($subtotal + $tax, 2);
        $data['status'] = $data['status'] ?? 'draft';

        $facture = Facture::create($data);

        return response()->json([
            'message' => 'Invoice created successfully',
            'facture' => $facture->load('reservation.client'),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(
            Facture::with('reservation.client', 'reservation.room.roomType')->findOrFail($id)
        );
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $facture = Facture::findOrFail($id);

        $data = $request->validate([
            'reservation_id' => ['sometimes', 'integer', 'exists:reservations,id'],
            'invoice_number' => [
                'sometimes',
                'string',
                'max:100',
                Rule::unique('factures', 'invoice_number')->ignore($facture->id),
            ],
            'issue_date' => ['sometimes', 'date'],
            'subtotal' => ['sometimes', 'numeric', 'min:0'],
            'tax_amount' => ['sometimes', 'numeric', 'min:0'],
            'total_amount' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'string', 'max:50'],
        ]);

        $subtotal = $data['subtotal'] ?? (float) $facture->subtotal;
        $tax = $data['tax_amount'] ?? (float) $facture->tax_amount;

        if (isset($data['subtotal']) || isset($data['tax_amount'])) {
            $data['total_amount'] = $data['total_amount'] ?? round($subtotal + $tax, 2);
        }

        $facture->update($data);

        return response()->json([
            'message' => 'Invoice updated successfully',
            'facture' => $facture->load('reservation.client'),
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $facture = Facture::findOrFail($id);
        $facture->delete();

        return response()->json(['message' => 'Invoice deleted successfully']);
    }

    private function nextInvoiceNumber(): string
    {
        $prefix = 'INV-'.now()->format('Ym').'-';

        $last = Facture::query()
            ->where('invoice_number', 'like', $prefix.'%')
            ->orderByDesc('invoice_number')
            ->value('invoice_number');

        $next = $last ? ((int) substr($last, strlen($prefix))) + 1 : 1;

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }
}
