<?php

use App\Http\Controllers\EmailPreviewController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/pratinjau-email/{jenis}', [EmailPreviewController::class, 'show'])
    ->whereIn('jenis', ['dibuat', 'pembayaran', 'pembatalan']);
