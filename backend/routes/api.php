<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FasilitasController;
use App\Http\Controllers\KamarController;
use App\Http\Controllers\TipeKamarController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('role:admin,receptionist,customer')->group(function () {
        Route::get('/kamar', [KamarController::class, 'index']);
        Route::get('/kamar/{kamar}', [KamarController::class, 'show']);

        Route::get('/tipe-kamar', [TipeKamarController::class, 'index']);
        Route::get('/tipe-kamar/{tipeKamar}', [TipeKamarController::class, 'show']);

        Route::get('/fasilitas', [FasilitasController::class, 'index']);
        Route::get('/fasilitas/{fasilitas}', [FasilitasController::class, 'show']);
    });

    Route::middleware('role:admin')->group(function () {
        Route::post('/kamar', [KamarController::class, 'store']);
        Route::match(['put', 'patch'], '/kamar/{kamar}', [KamarController::class, 'update']);
        Route::delete('/kamar/{kamar}', [KamarController::class, 'destroy']);

        Route::post('/tipe-kamar', [TipeKamarController::class, 'store']);
        Route::match(['put', 'patch'], '/tipe-kamar/{tipeKamar}', [TipeKamarController::class, 'update']);
        Route::delete('/tipe-kamar/{tipeKamar}', [TipeKamarController::class, 'destroy']);

        Route::post('/fasilitas', [FasilitasController::class, 'store']);
        Route::match(['put', 'patch'], '/fasilitas/{fasilitas}', [FasilitasController::class, 'update']);
        Route::delete('/fasilitas/{fasilitas}', [FasilitasController::class, 'destroy']);
    });
});
