<?php

namespace App\Exceptions;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

class RespondToErrors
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
     * The errors that have a page, in resources/views/pages/error.blade.php.
     *
     * @var list<int>
     */
    private const array PAGES = [404, 419, 429, 500, 503];

    /**
     * Show the error page to the browser, and errors inside the app as a message or a full page, since
     * Inertia would open them in a dialog.
     */
    public function __invoke(Response $response, Throwable $exception, Request $request): Response
    {
        $status = $response->getStatusCode();

        if (! $request->hasHeader('X-Inertia')) {
            return $this->withPage($response, $exception, $request);
        }

        if ($request->header('Purpose') === 'prefetch') {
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

    /**
     * Put the error page in the response, keeping its status and headers.
     *
     * JSON responses and the debug page stay as they are, and so does Laravel's plain page when the
     * error page itself can't be shown.
     */
    private function withPage(Response $response, Throwable $exception, Request $request): Response
    {
        $status = $response->getStatusCode();
        $isDebugPage = config('app.debug') && ! $exception instanceof HttpExceptionInterface;

        if ($isDebugPage || $request->expectsJson() || ! in_array($status, self::PAGES, true)) {
            return $response;
        }

        return rescue(
            fn (): Response => $response->setContent(view('pages.error', ['code' => $status])->render()),
            $response,
        );
    }
}
