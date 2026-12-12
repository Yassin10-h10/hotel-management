<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Reservations extends Model
{
    protected $fillable = [
        'client_id',
        'room_id',
        'check_in',
        'check_out',
        'guests_count',
        'nights',
        'total_amount',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'check_in' => 'date:Y-m-d',
            'check_out' => 'date:Y-m-d',
            'total_amount' => 'decimal:2',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Clients::class, 'client_id');
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Rooms::class, 'room_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payments::class, 'reservation_id');
    }

    public function factures(): HasMany
    {
        return $this->hasMany(Facture::class, 'reservation_id');
    }
}
