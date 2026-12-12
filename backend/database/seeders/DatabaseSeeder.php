<?php

namespace Database\Seeders;

use App\Models\Clients;
use App\Models\Rooms;
use App\Models\RoomTypes;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@hotel.test'],
            ['name' => 'Hotel Admin', 'password' => 'password', 'role' => 'admin', 'is_active' => true, 'email_verified_at' => now()],
        );

        User::firstOrCreate(
            ['email' => 'reception@hotel.test'],
            ['name' => 'Hotel Reception', 'password' => 'password', 'role' => 'receptionist', 'is_active' => true, 'email_verified_at' => now()],
        );

        $clientUser = User::firstOrCreate(
            ['email' => 'client@hotel.test'],
            ['name' => 'Demo Client', 'password' => 'password', 'role' => 'client', 'is_active' => true, 'email_verified_at' => now()],
        );

        Clients::firstOrCreate(
            ['identity_type' => 'CIN', 'identity_number' => 'AB123456'],
            [
                'user_id' => $clientUser->id,
                'first_name' => 'Demo',
                'last_name' => 'Client',
                'phone' => '0600000000',
                'address' => 'Casablanca',
            ],
        );

        $roomTypes = [
            ['name' => 'Single', 'description' => 'One single bed', 'capacity' => 1, 'base_price' => 350],
            ['name' => 'Double', 'description' => 'One double bed', 'capacity' => 2, 'base_price' => 550],
            ['name' => 'Suite', 'description' => 'Two-room suite', 'capacity' => 4, 'base_price' => 900],
        ];

        foreach ($roomTypes as $roomType) {
            RoomTypes::firstOrCreate(['name' => $roomType['name']], $roomType);
        }

        $rooms = [
            ['room_number' => '101', 'room_type' => 'Single', 'floor' => 1],
            ['room_number' => '102', 'room_type' => 'Single', 'floor' => 1],
            ['room_number' => '201', 'room_type' => 'Double', 'floor' => 2],
            ['room_number' => '202', 'room_type' => 'Double', 'floor' => 2],
            ['room_number' => '301', 'room_type' => 'Suite', 'floor' => 3],
        ];

        foreach ($rooms as $room) {
            $roomType = RoomTypes::where('name', $room['room_type'])->firstOrFail();

            Rooms::firstOrCreate(
                ['room_number' => $room['room_number']],
                [
                    'room_type_id' => $roomType->id,
                    'floor' => $room['floor'],
                    'status' => 'available',
                ],
            );
        }
    }
}
