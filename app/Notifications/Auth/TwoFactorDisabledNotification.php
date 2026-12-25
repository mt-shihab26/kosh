<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class TwoFactorDisabledNotification extends AbstractSecurityNotification
{
    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('Two-factor authentication was turned off');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('Logging in with your password no longer needs a code.');
    }
}
