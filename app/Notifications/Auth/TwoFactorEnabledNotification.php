<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class TwoFactorEnabledNotification extends AbstractSecurityNotification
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
