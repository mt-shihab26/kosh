<?php

namespace App\Http\Controllers;

use App\Enums\BudgetPeriod;
use App\Enums\Currency;
use App\Http\Requests\Budgets\StoreBudgetRequest;
use App\Http\Requests\Budgets\UpdateBudgetRequest;
use App\Models\Budget;
use App\Models\Category;
use App\Support\Timezone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Response;

class BudgetController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * Active ones come first, most spent first, then the archived ones. Each budget shows how much
     * of it is spent in the period today falls in.
     */
    public function index(Request $request): Response
    {
        $today = Carbon::today(Timezone::of($request));

        $budgets = $request->user()->budgets()
            ->with(["category:id,name,color,icon", "category.logo"])
            ->get();

        Category::inheritColors($request->user(), $budgets->pluck("category"));

        $percents = [];

        foreach ($budgets as $budget) {
            $progress = $budget->progress($today);
            $percents[$budget->id] = $progress["percent"];
            $budget->setAttribute("progress", $progress);
        }

        return inertia("budgets/index", [
            "budgets" => $budgets
                ->sortBy([
                    fn (Budget $a, Budget $b): int => ($a->archived_at !== null) <=> ($b->archived_at !== null),
                    fn (Budget $a, Budget $b): int => $percents[$b->id] <=> $percents[$a->id],
                ])
                ->values(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     *
     * The category comes from the query string, so a category's page can link here with it chosen,
     * and the currency is the one most of the user's active accounts use.
     */
    public function create(Request $request): Response
    {
        $currency = $request->user()->accounts()
            ->whereNull("archived_at")
            ->selectRaw("currency, count(*) as accounts")
            ->groupBy("currency")
            ->orderByDesc("accounts")
            ->value("currency");

        return inertia("budgets/create", [
            ...$this->formOptions($request),
            "categoryId" => $request->string("category")->toString() ?: null,
            "currency" => $currency ?? Currency::Bdt->value,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * The budget starts with the period today falls in.
     */
    public function store(StoreBudgetRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $period = BudgetPeriod::from($validated["period"]);

        $request->user()->budgets()->create([
            ...$validated,
            "starts_on" => $period->startOf(Carbon::today(Timezone::of($request))),
        ]);

        return to_route("budgets.index")->with("success", __("Budget created."));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Budget $budget): Response
    {
        abort_unless($budget->user_id === $request->user()->id, 404);

        $budget->load("category:id,name");

        return inertia("budgets/edit", [
            ...$this->formOptions($request),
            "budget" => $budget,
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * Changing the period makes the budget start again with the period today falls in.
     */
    public function update(UpdateBudgetRequest $request, Budget $budget): RedirectResponse
    {
        abort_unless($budget->user_id === $request->user()->id, 404);

        $budget->fill($request->safe()->except("archived"));

        if ($budget->isDirty("period")) {
            $budget->starts_on = $budget->period->startOf(Carbon::today(Timezone::of($request)));
        }

        if ($request->has("archived")) {
            $budget->archived_at = $request->boolean("archived") ? ($budget->archived_at ?? Carbon::now()) : null;
        }

        $budget->save();

        return to_route("budgets.index")->with("success", __("Budget updated."));
    }

    /**
     * Remove the specified resource from storage.
     *
     * The category and its transactions stay.
     */
    public function destroy(Request $request, Budget $budget): RedirectResponse
    {
        abort_unless($budget->user_id === $request->user()->id, 404);

        $budget->delete();

        return to_route("budgets.index")->with("success", __("Budget deleted."));
    }

    /**
     * Get the options the form chooses from.
     *
     * @return array{periods: list<array{value: string, label: string}>, currencies: list<array{value: string, label: string}>, categories: array<int, array<string, mixed>>}
     */
    private function formOptions(Request $request): array
    {
        return [
            "periods" => array_map(
                fn (BudgetPeriod $period): array => ["value" => $period->value, "label" => $period->label()],
                BudgetPeriod::cases(),
            ),
            "currencies" => array_map(
                fn (Currency $currency): array => ["value" => $currency->value, "label" => $currency->label()],
                Currency::cases(),
            ),
            "categories" => Category::optionsFor($request->user()),
        ];
    }
}
