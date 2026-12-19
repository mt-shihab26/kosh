<?php

namespace App\Http\Controllers\Reports;

use App\Enums\TransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reports\CategoryReportRequest;
use App\Models\Category;
use App\Support\Timezone;
use Illuminate\Support\Carbon;
use Inertia\Response;

class CategoryReportController extends Controller
{
    /**
     * Show the spending or income of each category over a date range, with the subcategories of the chosen category.
     */
    public function index(CategoryReportRequest $request): Response
    {
        $validated = $request->validated();
        $timezone = Timezone::of($request);
        $today = Carbon::today($timezone);

        $defaults = [
            'type' => 'expense',
            'category_id' => '',
            'from' => $today->copy()->startOfMonth()->toDateString(),
            'to' => $today->toDateString(),
        ];

        $filters = [
            'type' => $validated['type'] ?? $defaults['type'],
            'category_id' => $validated['category_id'] ?? $defaults['category_id'],
            'from' => $request->has('from') ? ($validated['from'] ?? '') : $defaults['from'],
            'to' => $request->has('to') ? ($validated['to'] ?? '') : $defaults['to'],
        ];

        $parent = $filters['category_id'] ? $request->user()->categories()->findOrFail($filters['category_id']) : null;

        return inertia('reports/categories/index', [
            'totals' => $request->user()->categoryTotals(
                TransactionType::from($filters['type']),
                $filters['from'] ? Carbon::parse($filters['from'], $timezone) : null,
                $filters['to'] ? Carbon::parse($filters['to'], $timezone) : null,
                $parent,
            ),
            'categories' => Category::optionsFor($request->user()),
            'defaults' => $defaults,
            'filters' => $filters,
        ]);
    }
}
