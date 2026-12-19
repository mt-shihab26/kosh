<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AttachmentController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ImportExportController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\RecurringTransactionController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/.well-known/passkey-endpoints', [HomeController::class, 'passkeys'])->name('well-known.passkeys');

Route::prefix("/dashboard")->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard.index');
});

Route::prefix('/transactions')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [TransactionController::class, 'index'])->name('transactions.index');
    Route::get('create', [TransactionController::class, 'create'])->name('transactions.create');
    Route::post('/', [TransactionController::class, 'store'])->name('transactions.store');
    Route::get('{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
    Route::get('{transaction}/edit', [TransactionController::class, 'edit'])->name('transactions.edit');
    Route::patch('{transaction}', [TransactionController::class, 'update'])->name('transactions.update');
    Route::delete('{transaction}', [TransactionController::class, 'destroy'])->name('transactions.destroy');
});

Route::prefix('/recurring-transactions')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [RecurringTransactionController::class, 'index'])->name('recurring-transactions.index');
    Route::get('create', [RecurringTransactionController::class, 'create'])->name('recurring-transactions.create');
    Route::post('/', [RecurringTransactionController::class, 'store'])->name('recurring-transactions.store');
    Route::get('{recurringTransaction}/edit', [RecurringTransactionController::class, 'edit'])->name('recurring-transactions.edit');
    Route::patch('{recurringTransaction}', [RecurringTransactionController::class, 'update'])->name('recurring-transactions.update');
    Route::delete('{recurringTransaction}', [RecurringTransactionController::class, 'destroy'])->name('recurring-transactions.destroy');
    Route::post('{recurringTransaction}/confirm', [RecurringTransactionController::class, 'confirm'])->name('recurring-transactions.confirm');
    Route::post('{recurringTransaction}/skip', [RecurringTransactionController::class, 'skip'])->name('recurring-transactions.skip');
});

Route::prefix('/settings/accounts')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [AccountController::class, 'index'])->name('accounts.index');
    Route::get('create', [AccountController::class, 'create'])->name('accounts.create');
    Route::post('/', [AccountController::class, 'store'])->name('accounts.store');
    Route::get('{account}', [AccountController::class, 'show'])->name('accounts.show');
    Route::get('{account}/edit', [AccountController::class, 'edit'])->name('accounts.edit');
    Route::patch('{account}', [AccountController::class, 'update'])->name('accounts.update');
    Route::delete('{account}', [AccountController::class, 'destroy'])->name('accounts.destroy');
});

Route::prefix('/settings/categories')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('create', [CategoryController::class, 'create'])->name('categories.create');
    Route::post('/', [CategoryController::class, 'store'])->name('categories.store');
    Route::get('{category}', [CategoryController::class, 'show'])->name('categories.show');
    Route::get('{category}/edit', [CategoryController::class, 'edit'])->name('categories.edit');
    Route::patch('{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
});

Route::prefix('/settings/tags')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [TagController::class, 'index'])->name('tags.index');
    Route::get('create', [TagController::class, 'create'])->name('tags.create');
    Route::post('/', [TagController::class, 'store'])->name('tags.store');
    Route::get('{tag}', [TagController::class, 'show'])->name('tags.show');
    Route::get('{tag}/edit', [TagController::class, 'edit'])->name('tags.edit');
    Route::patch('{tag}', [TagController::class, 'update'])->name('tags.update');
    Route::delete('{tag}', [TagController::class, 'destroy'])->name('tags.destroy');
});

Route::prefix('/attachments')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [AttachmentController::class, 'index'])->name('attachments.index');
});

Route::prefix('/import-export')->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [ImportExportController::class, 'index'])->name('import-export.index');
    Route::post('columns', [ImportExportController::class, 'columns'])->name('import-export.columns');
    Route::post('preview', [ImportExportController::class, 'preview'])->name('import-export.preview');
    Route::post('import', [ImportExportController::class, 'import'])->name('import-export.import');
    Route::get('export', [ImportExportController::class, 'export'])->name('import-export.export');
});

Route::prefix('/notifications')->middleware(['auth', 'verified'])->group(function () {
    Route::post('/read', [NotificationController::class, 'read'])->name('notifications.read');
});

Route::prefix('/files')->middleware(['auth', 'verified'])->group(function () {
    Route::get('{file}', [FileController::class, 'show'])->name('files.show');
});

Route::prefix('/settings')->middleware('auth')->group(function () {
    Route::get('/', [SettingsController::class, 'index'])->name('settings.index');

    Route::prefix('/profile')->group(function () {
        Route::get('/', [SettingsController::class, 'profile'])->name('settings.profile.edit');
        Route::patch('/', [SettingsController::class, 'updateProfile'])->name('settings.profile.update');
        Route::delete('/', [SettingsController::class, 'destroyProfile'])->middleware('verified')->name('settings.profile.destroy');
    });

    Route::prefix('/security')->middleware('verified')->group(function () {
        Route::get('/', [SettingsController::class, 'security'])->middleware('password.confirm')->name('settings.security.edit');
        Route::put('/password', [SettingsController::class, 'updatePassword'])->middleware('throttle:6,1')->name('settings.security.password.update');
    });

    Route::prefix('/appearance')->middleware('verified')->group(function () {
        Route::patch('/', [SettingsController::class, 'updateAppearance'])->name('settings.appearance.update');
    });
});
