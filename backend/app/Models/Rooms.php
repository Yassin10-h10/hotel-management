<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rooms extends Model
{
    protected $fillable = [
        'room_type_id',
        'room_number',
        'floor',
        'status',
        'description',
    ];

    public function roomType(): BelongsTo
    {
        return $this->belongsTo(RoomTypes::class, 'room_type_id');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservations::class, 'room_id');
    }
}
