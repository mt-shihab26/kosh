<?php

namespace App\Notifications;

use App\Models\RecurringTransaction;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class RecurringTransactionDueNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public RecurringTransaction $recurring) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification, as the bell in the header shows it.
     *
     * @return array{title: string, body: string, url: string}
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => __(':title is due', ['title' => $this->recurring->title()]),
            'body' => __('The :type of :amount :currency on :date is waiting. Confirm or skip it on the dashboard.', [
                'type' => mb_strtolower($this->recurring->type->label()),
                'amount' => number_format((float) $this->recurring->amount, 2),
                'currency' => $this->recurring->account->currency->value,
                'date' => $this->recurring->next_on->toFormattedDateString(),
            ]),
            'url' => route('dashboard.index'),
        ];
    }
}
