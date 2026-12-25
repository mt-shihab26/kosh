<?php

namespace App\Listeners\Passkeys;

use App\Models\User;
use App\Notifications\Passkeys\PasskeyRemovedNotification;
use Laravel\Passkeys\Events\PasskeyDeleted;

class SendPasskeyRemovedEmail
{
    /**
     * Email the user about a removed passkey, since it can lock them out.
     */
    public function handle(PasskeyDeleted $event): void
    {
        if ($event->user instanceof User) {
            $event->user->notify(new PasskeyRemovedNotification($event->user->timezone, $event->passkey->name));
        }
    }
}
