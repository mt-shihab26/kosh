<?php

namespace App\Listeners\TwoFactor;

use App\Notifications\TwoFactor\TwoFactorEnabledNotification;
use Laravel\Fortify\Events\TwoFactorAuthenticationConfirmed;

class SendTwoFactorEnabledEmail
{
    /**
     * Email the user that two-factor authentication is on, which it is once the first code was confirmed.
     */
    public function handle(TwoFactorAuthenticationConfirmed $event): void
    {
        $event->user->notify(new TwoFactorEnabledNotification($event->user->timezone));
    }
}
