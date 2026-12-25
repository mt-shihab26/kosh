<?php

namespace App\Listeners\Auth;

use App\Models\User;
use App\Notifications\Auth\WelcomeEmailNotification;
use Illuminate\Auth\Events\Verified;
use Illuminate\Support\Carbon;

class SendWelcomeEmail
{
    /**
     * Welcome the user by email once they confirm their address for the first time. Confirming a new
     * address later doesn't send it again.
     */
    public function handle(Verified $event): void
    {
        $user = $event->user;

        if (! $user instanceof User || $user->welcomed_at !== null) {
            return;
        }

        $user->forceFill(['welcomed_at' => Carbon::now()])->save();
        $user->notify(new WelcomeEmailNotification);
    }
}
