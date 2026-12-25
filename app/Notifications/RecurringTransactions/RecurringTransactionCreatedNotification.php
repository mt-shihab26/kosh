<?php

namespace App\Notifications\RecurringTransactions;

use App\Abstracts\Notifications\AbstractPreferredNotification;
use App\Models\RecurringTransaction;
use App\Models\User;
use Carbon\CarbonImmutable;

class RecurringTransactionCreatedNotification extends AbstractPreferredNotification
{
    /**
     * Create a new notification instance.
     *
     * @param  int  $created  How many transactions were added, more than one when dates were caught up.
     * @param  string  $from  The date of the first one.
     * @param  string  $to  The date of the last one.
     */
    public function __construct(public RecurringTransaction $recurring, public int $created, public string $from, public string $to) {}

    /**
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    public function type(): string
    {
        return 'recurring_created';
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
        $details = [
            'type' => mb_strtolower($this->recurring->type->label()),
            'account' => $this->recurring->account->name,
            'amount' => $this->money($this->recurring->amount, $this->recurring->account->currency->value),
            'from' => CarbonImmutable::parse($this->from)->toFormattedDateString(),
            'to' => CarbonImmutable::parse($this->to)->toFormattedDateString(),
        ];

        $body = match (true) {
            $this->created === 1 && $hasAmounts => __('An :type of :amount on :to was recorded in :account.', $details),
            $this->created === 1 => __('An :type on :to was recorded in :account.', $details),
            $hasAmounts => __(':count transactions of :amount each, from :from to :to, were recorded in :account.', ['count' => $this->created, ...$details]),
            default => __(':count transactions, from :from to :to, were recorded in :account.', ['count' => $this->created, ...$details]),
        };

        return [
            'title' => __(':title was added', ['title' => $this->recurring->title()]),
            'body' => $body,
            'url' => route('transactions.index', [
                'account_id' => $this->recurring->account_id,
                'from' => $this->from,
                'to' => $this->to,
            ]),
        ];
    }
}
