<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class RecoveryCodesReplacedNotification extends AbstractSecurityNotification
{
    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('Your recovery codes were replaced');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('Your old recovery codes no longer work.');
    }
}
