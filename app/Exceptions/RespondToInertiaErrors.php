<?php

namespace App\Exceptions;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class RespondToInertiaErrors
{
    /**
     * The message shown when an action inside the app fails.
     *
     * @var array<int, string>
     */
    private const array MESSAGES = [
        404 => "We couldn't find that. It may have been deleted.",
        419 => 'This page expired. Please try again.',
        429 => 'Too many tries. Wait a minute, then try again.',
        500 => 'Something went wrong on our side. Please try again.',
    ];

    /**
     * Show errors inside the app as a message or a full page, since Inertia would open them in a dialog.
     */
    public function __invoke(Response $response, Throwable $exception, Request $request): Response
    {
        $status = $response->getStatusCode();

        if (! $request->hasHeader('X-Inertia') || $request->header('Purpose') === 'prefetch') {
            return $response;
        }

        if ($status === 500 && config('app.debug')) {
            return $response;
        }

        if ($status === 503 || ($request->isMethod('GET') && in_array($status, [404, 429, 500], true))) {
            return Inertia::location($request->isMethod('GET') ? $request->fullUrl() : url()->previous());
        }

        if (isset(self::MESSAGES[$status]) && $request->hasSession()) {
            return back(303)->with('error', self::MESSAGES[$status]);
        }

        return $response;
    }
}
