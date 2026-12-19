<?php

namespace App\Http\Controllers\Reports;

use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\ComparisonReportRequest;
use App\Models\Category;
use App\Support\Timezone;
use Illuminate\Support\Carbon;
use Inertia\Response;

class ComparisonReportController extends Controller
{
    /**
     * Show the spending or income of each category month by month, ending at the chosen month.
     */
    public function index(ComparisonReportRequest $request): Response
    {
        $validated = $request->validated();
        $timezone = Timezone::of($request);

        $defaults = [
            'type' => 'expense',
            'category_id' => '',
            'months' => '6',
            'to' => Carbon::today($timezone)->format('Y-m'),
        ];

        $filters = [
            'type' => $validated['type'] ?? $defaults['type'],
            'category_id' => $validated['category_id'] ?? $defaults['category_id'],
            'months' => $validated['months'] ?? $defaults['months'],
            'to' => $validated['to'] ?? $defaults['to'],
        ];

        $parent = $filters['category_id'] ? $request->user()->categories()->findOrFail($filters['category_id']) : null;
        $months = (int) $filters['months'];
        $from = Carbon::parse("{$filters['to']}-01", $timezone)->subMonthsNoOverflow($months - 1);

        return inertia('reports/comparison/index', [
            'comparison' => $request->user()->monthlyCategoryTotals(TransactionType::from($filters['type']), $from, $months, $parent),
            'categories' => Category::optionsFor($request->user()),
            'defaults' => $defaults,
            'filters' => $filters,
        ]);
    }
}
