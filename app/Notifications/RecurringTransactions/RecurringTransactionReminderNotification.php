<?php

namespace App\Notifications\RecurringTransactions;

use App\Abstracts\Notifications\AbstractPreferredNotification;
use App\Models\RecurringTransaction;
use App\Models\User;

class RecurringTransactionReminderNotification extends AbstractPreferredNotification
{
    /**
     * The date of the occurrence that comes tomorrow.
     */
    public string $date;

    /**
     * Create a new notification instance.
     */
    public function __construct(public RecurringTransaction $recurring)
    {
        $this->date = $recurring->next_on->toDateString();
    }

    /**
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    public function type(): string
    {
        return 'recurring_reminder';
    }

    /**
     * Determine if the occurrence is still tomorrow when the queue gets to it.
     */
    public function shouldSend(User $notifiable, string $channel): bool
    {
        return parent::shouldSend($notifiable, $channel)
            && $this->recurring->next_on->toDateString() === $this->date
            && $this->recurring->isDueTomorrow();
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
     * Determine if the record the notification is about is in the trash.
     */
    protected function isAboutDeletedRecord(): bool
    {
        return $this->recurring->trashed();
    }

    /**
     * Get the text of the notification and the page it opens, with or without amounts in it.
     *
     * @return array{title: string, body: string, url: string}
     */
    protected function content(User $user, bool $hasAmounts): array
    {
        $type = mb_strtolower($this->recurring->type->label());
        $next = $this->recurring->auto_create
            ? __('Kosh will add it for you.')
            : __('Kosh will ask you to confirm it.');

        return [
            'title' => __(':title is due tomorrow', ['title' => $this->recurring->title()]),
            'body' => ($hasAmounts
                ? __('This :type is :amount.', ['type' => $type, 'amount' => $this->money($this->recurring->amount, $this->recurring->account->currency->value)]).' '
                : '').$next,
            'url' => route('recurring-transactions.index'),
        ];
    }
}
