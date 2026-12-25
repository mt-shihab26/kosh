<?php

namespace App\Notifications\Auth;

use App\Abstracts\Notifications\AbstractSecurityNotification;

class PasskeyAddedNotification extends AbstractSecurityNotification
{
    /**
     * Create a new notification instance.
     */
    public function __construct(string $timezone, public string $name)
    {
        parent::__construct($timezone);
    }

    /**
     * Get the subject of the email.
     */
    protected function subject(): string
    {
        return __('A passkey was added to your account');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('The passkey ":name" can now be used to log in to your account.', ['name' => $this->name]);
    }
}
