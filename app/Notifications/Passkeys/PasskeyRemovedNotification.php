<?php

namespace App\Notifications\Passkeys;

use App\Notifications\Shared\SecurityNotification;

class PasskeyRemovedNotification extends SecurityNotification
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
        return __('A passkey was removed from your account');
    }

    /**
     * Get what the change means for the user.
     */
    protected function description(): string
    {
        return __('The passkey ":name" can no longer be used to log in to your account.', ['name' => $this->name]);
    }
}
