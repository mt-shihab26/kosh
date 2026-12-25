<?php

namespace App\Listeners\Passkeys;

use App\Models\User;
use App\Notifications\Passkeys\PasskeyAddedNotification;
use Laravel\Passkeys\Events\PasskeyRegistered;

class SendPasskeyAddedEmail
{
    /**
     * Email the user about a new passkey, since it can log in without the password.
     */
    public function handle(PasskeyRegistered $event): void
    {
        if ($event->user instanceof User) {
            $event->user->notify(new PasskeyAddedNotification($event->user->timezone, $event->passkey->name));
        }
    }
}
