<?php

namespace App\Notifications\Budgets;

use App\Abstracts\Notifications\AbstractPreferredNotification;
use App\Models\Budget;
use App\Models\User;

class BudgetExceededNotification extends AbstractPreferredNotification
{
    /**
     * Create a new notification instance.
     *
     * @param  array{from: string, to: string, spent: numeric-string, remaining: numeric-string, percent: int}  $progress
     */
    public function __construct(public Budget $budget, public array $progress) {}

    /**
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    public function type(): string
    {
        return $this->progress['percent'] >= 100 ? 'budget_exceeded' : 'budget_warning';
    }

    /**
     * Determine if the record the notification is about is in the trash.
     */
    protected function isAboutDeletedRecord(): bool
    {
        return $this->budget->trashed();
    }

    /**
     * Get the text of the notification and the page it opens, with or without amounts in it.
     *
     * @return array{title: string, body: string, url: string}
     */
    protected function content(User $user, bool $hasAmounts): array
    {
        $isOver = $this->progress['percent'] >= 100;
        $period = mb_strtolower($this->budget->period->noun());

        return [
            'title' => $isOver
                ? __(':category budget is used up', ['category' => $this->budget->category->name])
                : __(':category budget is :percent% used', ['category' => $this->budget->category->name, 'percent' => $this->progress['percent']]),
            'body' => $hasAmounts
                ? __('You have spent :spent of :amount :currency this :period.', [
                    'spent' => number_format((float) $this->progress['spent'], 2),
                    'amount' => number_format((float) $this->budget->amount, 2),
                    'currency' => $this->budget->currency->value,
                    'period' => $period,
                ])
                : __('You have spent :percent% of it this :period.', ['percent' => $this->progress['percent'], 'period' => $period]),
            'url' => route('transactions.index', [
                'category_id' => $this->budget->category_id,
                'type' => 'expense',
                'from' => $this->progress['from'],
                'to' => $this->progress['to'],
            ]),
        ];
    }
}
