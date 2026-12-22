<?php

namespace App\Notifications;

use App\Models\Budget;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class BudgetExceededNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     *
     * @param  array{from: string, to: string, spent: numeric-string, remaining: numeric-string, percent: int}  $progress
     */
    public function __construct(public Budget $budget, public array $progress) {}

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
        $isOver = $this->progress['percent'] >= 100;

        return [
            'title' => $isOver
                ? __(':category budget is used up', ['category' => $this->budget->category->name])
                : __(':category budget is :percent% used', ['category' => $this->budget->category->name, 'percent' => $this->progress['percent']]),
            'body' => __('You have spent :spent of :amount :currency this :period.', [
                'spent' => number_format((float) $this->progress['spent'], 2),
                'amount' => number_format((float) $this->budget->amount, 2),
                'currency' => $this->budget->currency->value,
                'period' => mb_strtolower($this->budget->period->noun()),
            ]),
            'url' => route('transactions.index', [
                'category_id' => $this->budget->category_id,
                'type' => 'expense',
                'from' => $this->progress['from'],
                'to' => $this->progress['to'],
            ]),
        ];
    }
}
