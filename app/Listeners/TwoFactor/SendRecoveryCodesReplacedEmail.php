<?php

namespace App\Listeners\TwoFactor;

use App\Notifications\TwoFactor\RecoveryCodesReplacedNotification;
use Laravel\Fortify\Events\RecoveryCodesGenerated;

class SendRecoveryCodesReplacedEmail
{
    /**
     * Email the user that new recovery codes replaced the old ones.
     */
    public function handle(RecoveryCodesGenerated $event): void
    {
        $event->user->notify(new RecoveryCodesReplacedNotification($event->user->timezone));
    }
}
