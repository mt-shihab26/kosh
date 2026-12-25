<?php

namespace App\Notifications\RecurringTransactions;

use App\Models\User;

class RecurringTransactionWaitingNotification extends RecurringTransactionDueNotification
{
    /**
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    public function type(): string
    {
        return 'recurring_waiting';
    }

    /**
     * Determine if the notification also shows in the bell, which would only repeat what the app
     * already shows.
     */
    protected function isInBell(): bool
    {
        return false;
    }

    /**
     * Get the text of the notification and the page it opens, with or without amounts in it.
     *
     * @return array{title: string, body: string, url: string}
     */
    protected function content(User $user, bool $hasAmounts): array
    {
        return [
            ...parent::content($user, $hasAmounts),
            'title' => __(':title is still waiting', ['title' => $this->recurring->title()]),
        ];
    }
}
