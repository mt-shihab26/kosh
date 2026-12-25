<?php

namespace App\Notifications\TwoFactor;

use App\Notifications\Shared\SecurityNotification;

class TwoFactorEnabledNotification extends SecurityNotification
{
    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('Two-factor authentication was turned on');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('Logging in with your password now also needs a code from your authenticator app.');
    }
}
