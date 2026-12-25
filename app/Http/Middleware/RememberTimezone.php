<?php

namespace App\Http\Middleware;

use App\Support\Timezone;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RememberTimezone
{
    /**
     * Save the browser's timezone on the user when it changed, so scheduled notifications arrive at
     * the right time of their day.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $timezone = Timezone::sentWith($request);

        if ($user !== null && $timezone !== null && $user->timezone !== $timezone) {
            $user->forceFill(['timezone' => $timezone])->save();
        }

        return $next($request);
    }
}
