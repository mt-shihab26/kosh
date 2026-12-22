<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AttachmentController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CurrencyController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ImportController;
use App\Http\Controllers\MoreController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\RecurringTransactionController;
use App\Http\Controllers\Reports\CategoryReportController;
use App\Http\Controllers\Reports\ComparisonReportController;
use App\Http\Controllers\Reports\NetWorthReportController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\TrashController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/.well-known/passkey-endpoints', [HomeController::class, 'passkeys'])->name('well-known.passkeys');

Route::prefix("/dashboard")->middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard.index');
    Route::post('dismiss-guide', [DashboardController::class, 'dismissGuide'])->name('dashboard.dismiss-guide');
});

Route::prefix('/notifications')->middleware(['auth', 'verified'])->group(function () {
    Route::post('/read', [NotificationController::class, 'read'])->name('notifications.read');
});

Route::prefix('/files')->middleware(['auth', 'verified'])->group(function () {
    Route::get('{file}', [FileController::class, 'show'])->name('files.show');
});

Route::get('/more', [MoreController::class, 'index'])->middleware(['auth', 'verified'])->name('more.index');

Route::prefix('/tracking')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/transactions')->group(function () {
        Route::get('/', [TransactionController::class, 'index'])->name('transactions.index');
        Route::get('create', [TransactionController::class, 'create'])->name('transactions.create');
        Route::post('/', [TransactionController::class, 'store'])->name('transactions.store');
        Route::get('{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
        Route::get('{transaction}/edit', [TransactionController::class, 'edit'])->name('transactions.edit');
        Route::patch('{transaction}', [TransactionController::class, 'update'])->name('transactions.update');
        Route::delete('{transaction}', [TransactionController::class, 'destroy'])->name('transactions.destroy');
    });

    Route::prefix('/recurring-transactions')->group(function () {
        Route::get('/', [RecurringTransactionController::class, 'index'])->name('recurring-transactions.index');
        Route::get('create', [RecurringTransactionController::class, 'create'])->name('recurring-transactions.create');
        Route::post('/', [RecurringTransactionController::class, 'store'])->name('recurring-transactions.store');
        Route::get('{recurringTransaction}/edit', [RecurringTransactionController::class, 'edit'])->name('recurring-transactions.edit');
        Route::patch('{recurringTransaction}', [RecurringTransactionController::class, 'update'])->name('recurring-transactions.update');
        Route::delete('{recurringTransaction}', [RecurringTransactionController::class, 'destroy'])->name('recurring-transactions.destroy');
        Route::post('{recurringTransaction}/confirm', [RecurringTransactionController::class, 'confirm'])->name('recurring-transactions.confirm');
        Route::post('{recurringTransaction}/skip', [RecurringTransactionController::class, 'skip'])->name('recurring-transactions.skip');
    });

    Route::prefix('/budgets')->group(function () {
        Route::get('/', [BudgetController::class, 'index'])->name('budgets.index');
        Route::get('create', [BudgetController::class, 'create'])->name('budgets.create');
        Route::post('/', [BudgetController::class, 'store'])->name('budgets.store');
        Route::get('{budget}/edit', [BudgetController::class, 'edit'])->name('budgets.edit');
        Route::patch('{budget}', [BudgetController::class, 'update'])->name('budgets.update');
        Route::delete('{budget}', [BudgetController::class, 'destroy'])->name('budgets.destroy');
    });

    Route::prefix('/attachments')->group(function () {
        Route::get('/', [AttachmentController::class, 'index'])->name('attachments.index');
    });

    Route::prefix('/import')->group(function () {
        Route::get('/', [ImportController::class, 'index'])->name('imports.index');
        Route::post('columns', [ImportController::class, 'columns'])->name('imports.columns');
        Route::post('preview', [ImportController::class, 'preview'])->name('imports.preview');
        Route::post('/', [ImportController::class, 'store'])->name('imports.store');
    });

    Route::prefix('/export')->group(function () {
        Route::get('/', [ExportController::class, 'index'])->name('exports.index');
        Route::get('download', [ExportController::class, 'download'])->name('exports.download');
    });
});

Route::prefix('/reports')->middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/categories')->group(function () {
        Route::get('/', [CategoryReportController::class, 'index'])->name('reports.categories.index');
    });

    Route::prefix('/net-worth')->group(function () {
        Route::get('/', [NetWorthReportController::class, 'index'])->name('reports.net-worth.index');
    });

    Route::prefix('/comparison')->group(function () {
        Route::get('/', [ComparisonReportController::class, 'index'])->name('reports.comparison.index');
    });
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

    Route::prefix('/accounts')->middleware('verified')->group(function () {
        Route::get('/', [AccountController::class, 'index'])->name('accounts.index');
        Route::get('create', [AccountController::class, 'create'])->name('accounts.create');
        Route::post('/', [AccountController::class, 'store'])->name('accounts.store');
        Route::get('{account}', [AccountController::class, 'show'])->name('accounts.show');
        Route::get('{account}/edit', [AccountController::class, 'edit'])->name('accounts.edit');
        Route::patch('{account}', [AccountController::class, 'update'])->name('accounts.update');
        Route::post('{account}/adjust-balance', [AccountController::class, 'adjustBalance'])->name('accounts.adjust-balance');
        Route::delete('{account}', [AccountController::class, 'destroy'])->name('accounts.destroy');
    });

    Route::prefix('/categories')->middleware('verified')->group(function () {
        Route::get('/', [CategoryController::class, 'index'])->name('categories.index');
        Route::get('create', [CategoryController::class, 'create'])->name('categories.create');
        Route::post('/', [CategoryController::class, 'store'])->name('categories.store');
        Route::get('{category}', [CategoryController::class, 'show'])->name('categories.show');
        Route::get('{category}/edit', [CategoryController::class, 'edit'])->name('categories.edit');
        Route::patch('{category}', [CategoryController::class, 'update'])->name('categories.update');
        Route::delete('{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
    });

    Route::prefix('/tags')->middleware('verified')->group(function () {
        Route::get('/', [TagController::class, 'index'])->name('tags.index');
        Route::get('create', [TagController::class, 'create'])->name('tags.create');
        Route::post('/', [TagController::class, 'store'])->name('tags.store');
        Route::get('{tag}', [TagController::class, 'show'])->name('tags.show');
        Route::get('{tag}/edit', [TagController::class, 'edit'])->name('tags.edit');
        Route::patch('{tag}', [TagController::class, 'update'])->name('tags.update');
        Route::delete('{tag}', [TagController::class, 'destroy'])->name('tags.destroy');
    });

    Route::prefix('/currency')->middleware('verified')->group(function () {
        Route::get('/', [CurrencyController::class, 'edit'])->name('currency.edit');
        Route::patch('/', [CurrencyController::class, 'update'])->name('currency.update');
        Route::put('/rates', [CurrencyController::class, 'updateRates'])->name('currency.rates.update');
    });

    Route::prefix('/trash')->middleware('verified')->group(function () {
        Route::get('/', [TrashController::class, 'index'])->name('trash.index');
        Route::post('{kind}/{id}/restore', [TrashController::class, 'restore'])->name('trash.restore');
        Route::delete('{kind}/{id}', [TrashController::class, 'destroy'])->name('trash.destroy');
    });
});
