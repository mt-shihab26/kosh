<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class AccountDeletedNotification extends AbstractSecurityNotification
{
    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('Your account was deleted');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('You can no longer log in, and all your data will be erased for good after 90 days.');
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
