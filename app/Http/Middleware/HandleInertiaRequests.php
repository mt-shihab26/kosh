<?php

namespace App\Http\Middleware;

use App\Enums\AccountType;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;
use Symfony\Component\HttpFoundation\Response;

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
     * Pass the session's messages on as Inertia flash data, which the browser doesn't keep in its history.
     *
     * As normal props they would show again when the user goes back to the page.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->hasSession()) {
            $messages = array_filter($request->session()->only(['info', 'warning', 'success', 'error']));

            if ($messages !== []) {
                Inertia::flash($messages);
            }
        }

        return parent::handle($request, $next);
    }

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
                'sidebar' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
                'user' => $request->user(),
                'balance' => fn () => $request->user()?->balances(AccountType::Cash) ?? [],
                'notifications' => fn () => $request->user()?->notificationFeed() ?? ['unread' => 0, 'latest' => []],
            ],

        ];
    }
}
