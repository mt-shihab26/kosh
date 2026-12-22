<?php

namespace App\Http\Controllers\Reports;

use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\NetWorthReportRequest;
use App\Models\User;
use App\Support\Decimal;
use App\Support\Timezone;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Inertia\Response;

class NetWorthReportController extends Controller
{
    /**
     * The longest range, in days, that is shown day by day. Longer ranges are shown by month, so the
     * report never has to build hundreds of thousands of points.
     */
    private const int MAX_DAILY_DAYS = 731;

    /**
     * Show the total balance of the user's accounts at the end of each day or month over a date range.
     *
     * With no start date the range starts on the day of the first transaction. A daily range longer
     * than two years is shown by month instead.
     */
    public function index(NetWorthReportRequest $request): Response
    {
        $validated = $request->validated();
        $timezone = Timezone::of($request);
        $today = Carbon::today($timezone);

        $defaults = [
            'interval' => 'monthly',
            'from' => $today->copy()->startOfMonth()->subMonthsNoOverflow(11)->toDateString(),
            'to' => $today->toDateString(),
        ];

        $filters = [
            'interval' => $validated['interval'] ?? $defaults['interval'],
            'from' => $request->has('from') ? ($validated['from'] ?? '') : $defaults['from'],
            'to' => $request->has('to') ? ($validated['to'] ?? '') : $defaults['to'],
        ];

        $firstOccurredAt = $request->user()->transactions()->min('occurred_at');

        $from = match (true) {
            $filters['from'] !== '' => Carbon::parse($filters['from'], $timezone),
            $firstOccurredAt !== null => Carbon::parse($firstOccurredAt, 'UTC')->setTimezone($timezone)->startOfDay(),
            default => $today->copy(),
        };

        $to = $filters['to'] !== '' ? Carbon::parse($filters['to'], $timezone) : $today->copy();
        $to = $to->max($from);

        if ($filters['interval'] === 'daily' && $from->diffInDays($to) > self::MAX_DAILY_DAYS) {
            $filters['interval'] = 'monthly';
        }

        $netWorth = $this->netWorth($request->user(), $from, $to, $filters['interval'] === 'daily');

        return inertia('reports/net-worth/index', [
            'netWorth' => $netWorth,
            'combined' => count($netWorth) > 1 ? $this->combined($request->user(), $netWorth) : null,
            'defaults' => $defaults,
            'filters' => $filters,
        ]);
    }

    /**
     * Get the total balance of the user's accounts at the end of each day or month between two dates, both included, per currency.
     *
     * Each balance is the accounts' opening balances plus everything that came in or went out up to the end
     * of that day or month, transfers included, so moving money between two accounts of the same currency
     * changes nothing. Archived accounts are left out, as in User::balances(). The dates' timezone decides
     * where a day starts. For example:
     *
     *     $this->netWorth($user, Carbon::parse('2026-10-01'), Carbon::parse('2026-12-19'), false);
     *     // ["BDT" => [
     *     //     ["date" => "2026-10", "balance" => "3000.00"],
     *     //     ["date" => "2026-11", "balance" => "4500.00"],
     *     //     ["date" => "2026-12", "balance" => "5000.00"],
     *     // ]]
     *
     * @return array<string, list<array{date: string, balance: numeric-string}>>
     */
    private function netWorth(User $user, CarbonInterface $from, CarbonInterface $to, bool $isDaily): array
    {
        $timezone = $from->getTimezone();
        $format = $isDaily ? 'Y-m-d' : 'Y-m';
        $start = $from->copy()->startOfDay()->utc();
        $end = $to->copy()->addDay()->startOfDay()->utc();
        $signed = 'case when transactions.type = ? then transactions.amount else -transactions.amount end';

        $balances = $user->accounts()
            ->whereNull('archived_at')
            ->selectRaw('currency, sum(opening_balance) as total')
            ->groupBy('currency')
            ->orderBy('currency')
            ->toBase()
            ->pluck('total', 'currency')
            ->map(fn ($total): string => Decimal::from($total))
            ->all();

        $user->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->whereNull('accounts.archived_at')
            ->where('transactions.occurred_at', '<', $start)
            ->selectRaw("accounts.currency as currency, sum({$signed}) as total", [TransactionType::Income->value])
            ->groupBy('accounts.currency')
            ->toBase()
            ->get()
            ->each(function (object $row) use (&$balances): void {
                $balances[$row->currency] = bcadd($balances[$row->currency] ?? '0.00', Decimal::from($row->total), 2);
            });

        $changes = [];

        $user->transactions()
            ->join('accounts', 'accounts.id', '=', 'transactions.account_id')
            ->whereNull('accounts.deleted_at')
            ->whereNull('accounts.archived_at')
            ->where('transactions.occurred_at', '>=', $start)
            ->where('transactions.occurred_at', '<', $end)
            ->selectRaw("accounts.currency as currency, transactions.occurred_at as occurred_at, {$signed} as amount", [TransactionType::Income->value])
            ->orderBy('transactions.occurred_at')
            ->toBase()
            ->cursor()
            ->each(function (object $row) use (&$changes, $timezone, $format): void {
                $key = Carbon::parse($row->occurred_at, 'UTC')->setTimezone($timezone)->format($format);
                $changes[$row->currency][$key] = bcadd($changes[$row->currency][$key] ?? '0.00', Decimal::from($row->amount), 2);
            });

        $periods = [];
        $period = $isDaily ? $from->copy()->startOfDay() : $from->copy()->startOfMonth();

        while ($period->lte($to)) {
            $periods[] = $period->format($format);
            $period = $isDaily ? $period->addDay() : $period->addMonthNoOverflow();
        }

        ksort($balances);

        $netWorth = [];

        foreach ($balances as $currency => $balance) {
            $netWorth[$currency] = [];

            foreach ($periods as $date) {
                $balance = bcadd($balance, $changes[$currency][$date] ?? '0.00', 2);
                $netWorth[$currency][] = ['date' => $date, 'balance' => $balance];
            }
        }

        return $netWorth;
    }

    /**
     * Add up the per-currency net worth at each point in the user's default currency.
     *
     * Every point uses today's rates, since the app keeps one rate per currency rather than a history,
     * so the line shows the change in what the accounts hold, not in exchange rates. Currencies with
     * no rate are left out and listed as missing.
     *
     * @param  array<string, list<array{date: string, balance: numeric-string}>>  $netWorth
     * @return array{currency: string, points: list<array{date: string, balance: numeric-string}>, missing: list<string>}
     */
    private function combined(User $user, array $netWorth): array
    {
        $rates = $user->exchangeRatesToBase();
        $dates = array_column(reset($netWorth) ?: [], 'date');
        $points = [];
        $missing = [];

        foreach ($dates as $index => $date) {
            $total = $user->toBaseCurrency(array_map(fn (array $series): string => $series[$index]['balance'], $netWorth), $rates);
            $points[] = ['date' => $date, 'balance' => $total['amount']];
            $missing = $total['missing'];
        }

        return ['currency' => $user->currency->value, 'points' => $points, 'missing' => $missing];
    }
}
