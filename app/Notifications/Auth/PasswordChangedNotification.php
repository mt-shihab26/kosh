<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class PasswordChangedNotification extends AbstractSecurityNotification
{
    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('Your password was changed');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('Your new password works from now on, and your other devices were logged out.');
    }
}
