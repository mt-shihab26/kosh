<?php

namespace App\Notifications\Reports;

use App\Abstracts\Notifications\AbstractPreferredNotification;
use App\Models\User;
use Carbon\CarbonImmutable;

class MonthlySummaryNotification extends AbstractPreferredNotification
{
    /**
     * Create a new notification instance.
     *
     * @param  string  $month  The first day of the month, such as "2026-12-01".
     * @param  array<string, array{income: numeric-string, expense: numeric-string, net: numeric-string}>  $totals  Per currency.
     * @param  array<string, list<array{name: string|null, total: numeric-string}>>  $topCategories  Per currency, biggest first.
     */
    public function __construct(public string $month, public array $totals, public array $topCategories) {}

    /**
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    public function type(): string
    {
        return 'monthly_summary';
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
        $month = CarbonImmutable::parse($this->month);

        return [
            'title' => __('Your :month summary', ['month' => $month->format('F Y')]),
            'body' => $hasAmounts
                ? implode(' ', array_map($this->totalsLine(...), array_keys($this->totals), $this->totals))
                : __('See what came in, what went out and where it went.'),
            'url' => route('reports.categories.index', [
                'from' => $month->toDateString(),
                'to' => $month->endOfMonth()->toDateString(),
            ]),
        ];
    }

    /**
     * Get the lines of text in the email: for each currency, the totals and the biggest categories.
     *
     * @return list<string>
     */
    protected function mailLines(User $user, bool $hasAmounts): array
    {
        if (! $hasAmounts) {
            return parent::mailLines($user, $hasAmounts);
        }

        $lines = [];

        foreach ($this->totals as $currency => $totals) {
            $lines[] = $this->totalsLine($currency, $totals);

            $categories = array_map(
                fn (array $category): string => ($category['name'] ?? __('No category')).' '.$this->money($category['total'], $currency),
                $this->topCategories[$currency] ?? [],
            );

            if ($categories !== []) {
                $lines[] = __('Top spending: :categories.', ['categories' => implode(', ', $categories)]);
            }
        }

        return $lines;
    }

    /**
     * Write one currency's totals as a sentence.
     *
     * @param  array{income: numeric-string, expense: numeric-string, net: numeric-string}  $totals
     */
    private function totalsLine(string $currency, array $totals): string
    {
        return __('Income :income, spending :expense, net :net.', [
            'income' => $this->money($totals['income'], $currency),
            'expense' => $this->money($totals['expense'], $currency),
            'net' => $this->money($totals['net'], $currency),
        ]);
    }
}
