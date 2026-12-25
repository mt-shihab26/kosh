<?php

use App\Http\Controllers\General\DashboardController;
use App\Http\Controllers\General\FileController;
use App\Http\Controllers\General\MoreController;
use App\Http\Controllers\General\NotificationController;
use App\Http\Controllers\Reports\CategoryController as ReportCategoryController;
use App\Http\Controllers\Reports\ComparisonController;
use App\Http\Controllers\Reports\NetWorthController;
use App\Http\Controllers\Settings\AccountController;
use App\Http\Controllers\Settings\CategoryController;
use App\Http\Controllers\Settings\CurrencyController;
use App\Http\Controllers\Settings\DataDownloadController;
use App\Http\Controllers\Settings\NotificationController as NotificationSettingsController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\Settings\TagController;
use App\Http\Controllers\Settings\TrashController;
use App\Http\Controllers\Site\HomeController;
use App\Http\Controllers\Tracking\AttachmentController;
use App\Http\Controllers\Tracking\BudgetController;
use App\Http\Controllers\Tracking\ExportController;
use App\Http\Controllers\Tracking\ImportController;
use App\Http\Controllers\Tracking\RecurringTransactionController;
use App\Http\Controllers\Tracking\TransactionController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/changelog', [HomeController::class, 'changelog'])->name('changelog');
Route::get('/privacy', [HomeController::class, 'privacy'])->name('privacy');
Route::get('/terms', [HomeController::class, 'terms'])->name('terms');
Route::get('/contact', [HomeController::class, 'contact'])->name('contact');
Route::get('/security', [HomeController::class, 'security'])->name('security');
Route::get('/sitemap.xml', [HomeController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [HomeController::class, 'robots'])->name('robots');
Route::get('/.well-known/passkey-endpoints', [HomeController::class, 'passkeys'])->name('well-known.passkeys');

Route::prefix('/space')->middleware('auth')->group(function () {
    Route::middleware('verified')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard.index');
        Route::get('/more', [MoreController::class, 'index'])->name('more.index');

        Route::post('/dashboard/dismiss-guide', [DashboardController::class, 'dismissGuide'])->name('dashboard.dismiss-guide');
        Route::post('/notifications/read', [NotificationController::class, 'read'])->name('notifications.read');
        Route::get('/notifications/{notification}', [NotificationController::class, 'show'])->whereUuid('notification')->name('notifications.show');
        Route::get('/files/{file}', [FileController::class, 'show'])->name('files.show');
    });

    Route::prefix('/tracking')->middleware('verified')->group(function () {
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
            Route::post('columns', [ImportController::class, 'columns'])->middleware('throttle:import-previews')->name('imports.columns');
            Route::post('preview', [ImportController::class, 'preview'])->middleware('throttle:import-previews')->name('imports.preview');
            Route::post('/', [ImportController::class, 'store'])->middleware('throttle:imports')->name('imports.store');
        });

        Route::prefix('/export')->group(function () {
            Route::get('/', [ExportController::class, 'index'])->name('exports.index');
            Route::get('download', [ExportController::class, 'download'])->name('exports.download');
        });
    });

    Route::prefix('/reports')->middleware('verified')->group(function () {
        Route::prefix('/categories')->group(function () {
            Route::get('/', [ReportCategoryController::class, 'index'])->name('reports.categories.index');
        });

        Route::prefix('/net-worth')->group(function () {
            Route::get('/', [NetWorthController::class, 'index'])->name('reports.net-worth.index');
        });

        Route::prefix('/comparison')->group(function () {
            Route::get('/', [ComparisonController::class, 'index'])->name('reports.comparison.index');
        });
    });

    Route::prefix('/settings')->group(function () {
        Route::get('/', [ProfileController::class, 'index'])->name('settings.index');

        Route::prefix('/profile')->group(function () {
            Route::get('/', [ProfileController::class, 'edit'])->name('settings.profile.edit');
            Route::patch('/', [ProfileController::class, 'update'])->middleware('throttle:6,1')->name('settings.profile.update');
            Route::delete('/', [ProfileController::class, 'destroy'])->middleware(['verified', 'throttle:6,1'])->name('settings.profile.destroy');
        });

        Route::get('/data-download', [DataDownloadController::class, 'show'])->middleware(['verified', 'throttle:6,1'])->name('settings.data-download');

        Route::prefix('/security')->middleware('verified')->group(function () {
            Route::get('/', [SecurityController::class, 'edit'])->middleware('password.confirm')->name('settings.security.edit');
            Route::put('/', [SecurityController::class, 'update'])->middleware('throttle:6,1')->name('settings.security.password.update');
        });

        Route::prefix('/notifications')->middleware('verified')->group(function () {
            Route::get('/', [NotificationSettingsController::class, 'edit'])->name('settings.notifications.edit');
            Route::patch('/', [NotificationSettingsController::class, 'update'])->name('settings.notifications.update');
            Route::post('/device', [NotificationSettingsController::class, 'storeDevice'])->middleware('throttle:10,1')->name('settings.notifications.device.store');
            Route::delete('/device', [NotificationSettingsController::class, 'destroyDevice'])->name('settings.notifications.device.destroy');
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
            Route::patch('/auto-rates', [CurrencyController::class, 'updateAutoRates'])->name('currency.auto-rates.update');
            Route::patch('/appearance', [CurrencyController::class, 'updateAppearance'])->name('currency.appearance.update');
        });

        Route::prefix('/trash')->middleware('verified')->group(function () {
            Route::get('/', [TrashController::class, 'index'])->name('trash.index');
            Route::post('{kind}/{id}/restore', [TrashController::class, 'restore'])->name('trash.restore');
            Route::delete('{kind}/{id}', [TrashController::class, 'destroy'])->name('trash.destroy');
        });
    });
});
