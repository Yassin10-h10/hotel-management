<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GoogleAuthController;
use App\Http\Controllers\Api\V1\ClientsController;
use App\Http\Controllers\Api\V1\FactureController;
use App\Http\Controllers\Api\V1\PaymentsController;
use App\Http\Controllers\Api\V1\ReservationsController;
use App\Http\Controllers\Api\V1\RoomsController;
use App\Http\Controllers\Api\V1\RoomTypesController;
use App\Http\Controllers\Api\V1\UsersController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::post('/reset-password', [AuthController::class, 'ForgetPassword'])->middleware('throttle:6,1');
Route::post('/reset-password/confirm', [AuthController::class, 'ResetPassword']);

Route::post('/verify-email', [AuthController::class, 'verifyEmail'])->middleware('throttle:6,1');

Route::middleware('web')->group(function () {
    Route::get('/google/redirect', [GoogleAuthController::class, 'redirect']);
    Route::get('/google/callback', [GoogleAuthController::class, 'callback']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::middleware(['auth:sanctum', 'role:client'])->prefix('me')->group(function () {
    Route::get('/reservations', [ReservationsController::class, 'myIndex']);
    Route::post('/reservations', [ReservationsController::class, 'storeForCurrentClient']);
});

Route::prefix('v1')->group(function () {

    Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
        Route::apiResource('users', UsersController::class);
    });

    Route::middleware(['auth:sanctum', 'role:admin,receptionist'])->group(function () {
        Route::apiResource('clients', ClientsController::class);
        Route::apiResource('payments', PaymentsController::class);
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::apiResource('rooms', RoomsController::class)->only(['index']);
        Route::apiResource('room-type', RoomTypesController::class)->only(['index', 'show']);
    });

    Route::middleware(['auth:sanctum', 'role:admin,receptionist'])->group(function () {
        Route::apiResource('rooms', RoomsController::class)->only(['show', 'store', 'update', 'destroy']);
        Route::apiResource('room-type', RoomTypesController::class)->only(['store', 'update', 'destroy']);
    });

    Route::middleware(['auth:sanctum', 'role:admin,receptionist'])->group(function () {
        Route::apiResource('reservation', ReservationsController::class)->only(['index', 'show', 'store']);
        Route::apiResource('reservation', ReservationsController::class)->only(['update', 'destroy']);
    });

    Route::middleware(['auth:sanctum', 'role:admin,receptionist'])->group(function () {
        Route::apiResource('facture', FactureController::class)->only(['index', 'show']);
        Route::apiResource('facture', FactureController::class)->only(['store', 'update', 'destroy']);
    });
});
