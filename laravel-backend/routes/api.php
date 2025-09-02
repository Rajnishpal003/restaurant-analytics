<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RestaurantController;

Route::get('/restaurants', [RestaurantController::class, 'index']);            // aggregated list with filters + pagination
Route::get('/restaurants/{id}/metrics', [RestaurantController::class, 'metrics']);
Route::get('/top-restaurants', [RestaurantController::class, 'top']);
