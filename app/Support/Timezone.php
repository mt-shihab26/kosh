<?php

namespace App\Support;

use DateTimeZone;
use Illuminate\Http\Request;

class Timezone
{
    /**
     * Get the timezone of the browser that made the request, such as "Asia/Dhaka".
     *
     * The browser sends it in the timezone cookie. Times are stored in UTC, and this only decides
     * where a day starts and ends, so "today" means the user's today. Falls back to UTC.
     */
    public static function of(Request $request): string
    {
        return self::sentWith($request) ?? 'UTC';
    }

    /**
     * Get the timezone the browser sent, or null when it sent none or one that doesn't exist.
     *
     * Older names count too, since some browsers still send them, such as "Asia/Calcutta" for
     * "Asia/Kolkata".
     */
    public static function sentWith(Request $request): ?string
    {
        $timezone = $request->cookie('timezone');

        return is_string($timezone) && in_array($timezone, DateTimeZone::listIdentifiers(DateTimeZone::ALL_WITH_BC), true) ? $timezone : null;
    }
}
