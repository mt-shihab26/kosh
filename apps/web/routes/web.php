<?php

use App\Http\Controllers\Accounts\AccountController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\Settings\AppearanceController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\Settings\SettingsController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/.well-known/passkey-endpoints', [HomeController::class, 'passkeys'])->name('well-known.passkeys');

Route::prefix("dashboard")->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard.index');
});

Route::prefix('/accounts')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [AccountController::class, 'index'])->name('accounts.index');
    Route::get('create', [AccountController::class, 'create'])->name('accounts.create');
    Route::post('/', [AccountController::class, 'store'])->name('accounts.store');
    Route::get('{account}', [AccountController::class, 'show'])->name('accounts.show');
    Route::get('{account}/edit', [AccountController::class, 'edit'])->name('accounts.edit');
    Route::patch('{account}', [AccountController::class, 'update'])->name('accounts.update');
    Route::delete('{account}', [AccountController::class, 'destroy'])->name('accounts.destroy');
});

Route::prefix('/settings')->middleware('auth')->group(function () {
    Route::get('/', [SettingsController::class, 'index'])->name('settings.index');

    Route::prefix('/profile')->group(function () {
        Route::get('/', [ProfileController::class, 'edit'])->name('settings.profile.edit');
        Route::patch('/', [ProfileController::class, 'update'])->name('settings.profile.update');
        Route::delete('/', [ProfileController::class, 'destroy'])->middleware('verified')->name('settings.profile.destroy');
    });

    Route::prefix('/security')->middleware('verified')->group(function () {
        Route::get('/', [SecurityController::class, 'edit'])->middleware('password.confirm')->name('settings.security.edit');
        Route::put('/password', [SecurityController::class, 'update'])->middleware('throttle:6,1')->name('settings.security.password.update');
    });

    Route::prefix('/appearance')->middleware('verified')->group(function () {
        Route::get('/', [AppearanceController::class, 'edit'])->name('settings.appearance.edit');
    });
});
