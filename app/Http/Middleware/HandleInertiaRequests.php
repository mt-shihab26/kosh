<?php

namespace App\Http\Middleware;

use App\Enums\AccountType;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'components.layouts.app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'shared' => [
                'name' => config('app.name'),
                'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
                'auth' => [
                    'user' => $request->user(),
                ],
                'cashBalances' => fn () => $request->user()?->balances(AccountType::Cash) ?? [],
                'notifications' => fn () => $request->user()?->notificationFeed() ?? ['unread' => 0, 'latest' => []],
                'flash' => fn () => $this->flash($request),
            ],

        ];
    }

    /**
     * Get the session flash messages.
     *
     * @return array{info: string|null, warning: string|null, success: string|null, error: string|null, undo: string|null}
     */
    private function flash(Request $request): array
    {
        return [
            'info' => $request->session()->get('info'),
            'warning' => $request->session()->get('warning'),
            'success' => $request->session()->get('success'),
            'error' => $request->session()->get('error'),
            'undo' => $request->session()->get('undo'),
        ];
    }
}
