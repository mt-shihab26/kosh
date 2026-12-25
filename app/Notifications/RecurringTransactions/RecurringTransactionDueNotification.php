<?php

namespace App\Notifications\RecurringTransactions;

use App\Abstracts\Notifications\AbstractPreferredNotification;
use App\Models\RecurringTransaction;
use App\Models\User;
use Carbon\CarbonImmutable;

class RecurringTransactionDueNotification extends AbstractPreferredNotification
{
    /**
     * The date of the occurrence that is due.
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
        return 'recurring_due';
    }

    /**
     * Determine if the occurrence is still due when the queue gets to it, and not confirmed or skipped.
     */
    public function shouldSend(User $notifiable, string $channel): bool
    {
        return parent::shouldSend($notifiable, $channel)
            && $this->recurring->due_at !== null
            && $this->recurring->next_on->toDateString() === $this->date;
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
        $date = CarbonImmutable::parse($this->date)->toFormattedDateString();

        return [
            'title' => __(':title is due', ['title' => $this->recurring->title()]),
            'body' => $hasAmounts
                ? __('The :type of :amount on :date is waiting. Confirm or skip it on the dashboard.', [
                    'type' => $type,
                    'amount' => $this->money($this->recurring->amount, $this->recurring->account->currency->value),
                    'date' => $date,
                ])
                : __('The :type on :date is waiting. Confirm or skip it on the dashboard.', ['type' => $type, 'date' => $date]),
            'url' => route('dashboard.index'),
        ];
    }
}
