<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use NotificationChannels\WebPush\PushSubscription;

/**
 * The browser a request comes from, as a device that can get push notifications.
 *
 * An encrypted cookie holds the id of the browser's push subscription, so the server knows which one
 * to delete when the user logs out on that device.
 */
class PushDevice
{
    /**
     * The name of the cookie.
     */
    private const string COOKIE = 'push_device';

    /**
     * How long the cookie is kept, which is the longest browsers allow.
     */
    private const int MINUTES = 400 * 24 * 60;

    /**
     * Get the id of the push subscription of the browser that made the request, if it has one.
     */
    public static function subscriptionId(Request $request): ?int
    {
        $id = $request->cookie(self::COOKIE);

        return is_string($id) && ctype_digit($id) ? (int) $id : null;
    }

    /**
     * Determine if the browser that made the request gets the user's push notifications.
     */
    public static function isSubscribed(Request $request, User $user): bool
    {
        $id = self::subscriptionId($request);

        return $id !== null && $user->pushSubscriptions()->whereKey($id)->exists();
    }

    /**
     * Remember which push subscription belongs to the browser.
     */
    public static function remember(int $subscriptionId): void
    {
        Cookie::queue(self::COOKIE, (string) $subscriptionId, self::MINUTES);
    }

    /**
     * Delete the push subscription of the browser that made the request, whoever turned it on.
     */
    public static function forget(Request $request): void
    {
        $id = self::subscriptionId($request);

        if ($id === null) {
            return;
        }

        PushSubscription::query()->whereKey($id)->delete();
        Cookie::queue(Cookie::forget(self::COOKIE));
    }
}
