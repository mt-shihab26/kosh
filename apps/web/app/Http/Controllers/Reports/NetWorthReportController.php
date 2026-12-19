<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\NetWorthReportRequest;
use App\Support\Timezone;
use Illuminate\Support\Carbon;
use Inertia\Response;

class NetWorthReportController extends Controller
{
    /**
     * Show the total balance of the user's accounts at the end of each day or month over a date range.
     *
     * With no start date the range starts on the day of the first transaction.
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

        return inertia('reports/net-worth/index', [
            'netWorth' => $request->user()->netWorth($from, $to->max($from), $filters['interval'] === 'daily'),
            'defaults' => $defaults,
            'filters' => $filters,
        ]);
    }
}
