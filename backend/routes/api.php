<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AvailabilityController;
use App\Http\Controllers\Api\FacilityController;
use App\Http\Controllers\Api\MidtransConfigController;
use App\Http\Controllers\Api\MidtransWebhookController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PaymentStatusController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\RoomTypeController;
use App\Http\Controllers\Api\VoucherController;
use Illuminate\Support\Facades\Route;

// Public read-only master data
Route::get('/room-types', [RoomTypeController::class, 'index']);
Route::get('/room-types/{roomType}', [RoomTypeController::class, 'show']);
Route::get('/facilities', [FacilityController::class, 'index']);
Route::get('/facilities/{facility}', [FacilityController::class, 'show']);
Route::get('/vouchers', [VoucherController::class, 'index']);
Route::get('/rooms/available', [AvailabilityController::class, 'available']);
Route::get('/rooms', [RoomController::class, 'index']);
Route::get('/rooms/{room}', [RoomController::class, 'show']);

// Public Snap configuration and server-to-server notification
Route::get('/payments/midtrans/config', [MidtransConfigController::class, 'show']);
Route::post('/payments/midtrans/notification', [MidtransWebhookController::class, 'handle']);

// Auth
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/auth/google', [AuthController::class, 'google'])->middleware('throttle:10,1');
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:6,1');
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:6,1');
Route::get('/auth/email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail'])
    ->middleware(['signed', 'throttle:10,1'])
    ->name('verification.verify');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/payments/midtrans/status/{order_id}', [PaymentStatusController::class, 'show']);

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/email/resend', [AuthController::class, 'resendVerification'])->middleware('throttle:6,1');

    Route::get('/reservations', [ReservationController::class, 'index']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::get('/reservations/{reservation}', [ReservationController::class, 'show']);
    Route::get('/reservations/{reservation}/logs', [ReservationController::class, 'logs']);
    Route::patch('/reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
    Route::post('/reservations/{reservation}/pay', [ReservationController::class, 'pay']);

    Route::middleware('role:pengelola')->group(function () {
        Route::patch('/reservations/{reservation}/status', [ReservationController::class, 'updateStatus']);
        Route::get('/payments', [PaymentController::class, 'index']);
        Route::get('/availability', [AvailabilityController::class, 'adminIndex']);

        Route::post('/room-types', [RoomTypeController::class, 'store']);
        Route::put('/room-types/{roomType}', [RoomTypeController::class, 'update']);
        Route::patch('/room-types/{roomType}', [RoomTypeController::class, 'update']);
        Route::delete('/room-types/{roomType}', [RoomTypeController::class, 'destroy']);

        Route::post('/rooms', [RoomController::class, 'store']);
        Route::put('/rooms/{room}', [RoomController::class, 'update']);
        Route::patch('/rooms/{room}', [RoomController::class, 'update']);
        Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);

        Route::post('/facilities', [FacilityController::class, 'store']);
        Route::put('/facilities/{facility}', [FacilityController::class, 'update']);
        Route::patch('/facilities/{facility}', [FacilityController::class, 'update']);
        Route::delete('/facilities/{facility}', [FacilityController::class, 'destroy']);
        Route::put('/facilities/{facility}/usage', [FacilityController::class, 'updateUsage']);
    });
});
