<?php

use App\Http\Controllers\Api\ManagerReservationController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReservationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/rooms/available', [ReservationController::class, 'available']);

Route::middleware(['auth:sanctum', 'role:pelanggan'])->group(function () {
    Route::get('/reservations', [ReservationController::class, 'index']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::get('/reservations/{reservation}', [ReservationController::class, 'show']);
    Route::post('/reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
    Route::post('/reservations/{reservation}/pay', [PaymentController::class, 'pay']);
});

Route::middleware(['auth:sanctum', 'role:pengelola'])
    ->prefix('manager')
    ->group(function () {
        Route::get('/reservations', [ManagerReservationController::class, 'index']);
        Route::get('/reservations/{reservation}', [ManagerReservationController::class, 'show']);
        Route::post('/reservations/{reservation}/confirm-cash', [PaymentController::class, 'confirmCash']);
        Route::post('/reservations/{reservation}/check-in', [ManagerReservationController::class, 'checkIn']);
        Route::post('/reservations/{reservation}/complete', [ManagerReservationController::class, 'complete']);
        Route::post('/reservations/{reservation}/cancel', [ManagerReservationController::class, 'cancel']);
    });
