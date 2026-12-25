<?php

namespace App\Listeners\TwoFactor;

use App\Notifications\TwoFactor\TwoFactorDisabledNotification;
use Laravel\Fortify\Events\TwoFactorAuthenticationDisabled;

class SendTwoFactorDisabledEmail
{
    /**
     * Email the user that two-factor authentication was turned off.
     *
     * Leaving the setup halfway fires the event too, so only a confirmed one sends an email.
     */
    public function handle(TwoFactorAuthenticationDisabled $event): void
    {
        if ($event->user->wasChanged('two_factor_confirmed_at')) {
            $event->user->notify(new TwoFactorDisabledNotification($event->user->timezone));
        }
    }
}
