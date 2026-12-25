<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class EmailChangedNotification extends AbstractSecurityNotification
{
    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('Your email address was changed');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('This address no longer works for logging in. Emails now go to the new one.');
    }

    /**
     * Determine if the user can get back in by resetting their password, which this address no
     * longer allows.
     */
    protected function canResetPassword(): bool
    {
        return false;
    }
}
