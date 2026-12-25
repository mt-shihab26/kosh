<?php

namespace App\Http\Controllers\Settings;

use App\Enums\FileCollection;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Categories\IndexCategoryRequest;
use App\Http\Requests\Settings\Categories\ShowCategoryRequest;
use App\Http\Requests\Settings\Categories\StoreCategoryRequest;
use App\Http\Requests\Settings\Categories\UpdateCategoryRequest;
use App\Models\Budget;
use App\Models\Category;
use App\Models\File;
use App\Models\User;
use App\Support\Timezone;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Response;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexCategoryRequest $request): Response
    {
        $validated = $request->validated();

        $defaults = [
            "search" => "",
            "status" => "active",
            "sort" => "latest",
        ];

        $filters = [
            "search" => $validated["search"] ?? $defaults["search"],
            "status" => $validated["status"] ?? $defaults["status"],
            "sort" => $validated["sort"] ?? $defaults["sort"],
        ];

        $categories = $request->user()->categories()
            ->when(! $filters["search"], fn (Builder $q) => $q->whereNull("category_id"))
            ->with("logo")
            ->withCount("categories")
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereContains("name", $search)->orWhereContains("description", $search)))
            ->when($filters["status"] === "active", fn (Builder $q) => $q->whereNull("archived_at"))
            ->when($filters["status"] === "archived", fn (Builder $q) => $q->whereNotNull("archived_at"))
            ->when($filters["sort"] === "latest", fn (Builder $q) => $q->latest())
            ->when($filters["sort"] === "oldest", fn (Builder $q) => $q->oldest())
            ->when($filters["sort"] === "name_asc", fn (Builder $q) => $q->orderBy("name"))
            ->when($filters["sort"] === "name_desc", fn (Builder $q) => $q->orderByDesc("name"))
            ->limit(100)
            ->get();

        if ($filters["search"]) {
            $this->attachAncestors($categories, $request->user());
        }

        Category::inheritColors($request->user(), $categories);

        $totals = Category::totalsFor($request->user());
        $categories->each(fn (Category $category) => $category->setAttribute("totals", $totals[$category->id] ?? []));

        return inertia("settings/categories/index", [
            "categories" => $categories,
            "defaults" => $defaults,
            "filters" => $filters,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request): Response
    {
        $parentId = $request->query("category");
        $parent = is_string($parentId) && Str::isUuid($parentId)
            ? $request->user()->categories()->find($parentId)
            : null;

        return inertia("settings/categories/create", [
            "parents" => $this->parentCategories($request->user()),
            "parentId" => $parent?->id,
            "ancestors" => $parent ? [["id" => $parent->id, "name" => $parent->name], ...$this->ancestors($parent)] : [],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCategoryRequest $request): RedirectResponse
    {
        $category = $request->user()->categories()->create($request->safe()->except(["logo", "remove_logo"]));

        $this->saveLogo($request, $category);

        return to_route("categories.show", $category)->with("success", __("Category created."));
    }

    /**
     * Display the specified resource.
     */
    public function show(ShowCategoryRequest $request, Category $category): Response
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        [$from, $to] = $request->bounds();

        $category->load(["logo", "category", "categories" => fn ($q) => $q->with("logo")->withCount("categories")->orderBy("name")]);
        $categoryIds = [$category->id, ...$category->descendantIds()];
        $category->setAttribute("transactions_count", $request->user()->transactions()->inCategories($categoryIds)->count());
        $totals = Category::totalsFor($request->user(), $from, $to);
        $category->setAttribute("totals", $totals[$category->id] ?? []);
        $category->categories->each(fn (Category $subcategory) => $subcategory->setAttribute("totals", $totals[$subcategory->id] ?? []));

        $recentTransactions = $request->user()->transactions()
            ->inCategories($categoryIds)
            ->when($from, fn (Builder $q, Carbon $from) => $q->where("occurred_at", ">=", $from))
            ->when($to, fn (Builder $q, Carbon $to) => $q->where("occurred_at", "<", $to))
            ->with(["account:id,name,currency", "category:id,name,color,icon", "category.logo", "transaction:id,account_id", "transaction.account:id,name"])
            ->withCount("splits")
            ->orderByDesc("occurred_at")
            ->orderByDesc("created_at")
            ->limit(10)
            ->get();

        Category::inheritColors($request->user(), [$category, ...$category->categories, ...$recentTransactions->pluck("category")]);

        $today = Carbon::today(Timezone::of($request));
        $budgets = $category->budgets()->whereNull("archived_at")->orderBy("period")->get();
        $budgets->each(fn (Budget $budget) => $budget->setAttribute("progress", $budget->progress($today)));

        return inertia("settings/categories/show", [
            "category" => $category,
            "budgets" => $budgets->makeHidden("category"),
            "recentTransactions" => $recentTransactions,
            "period" => $request->period(),
            "ancestors" => $this->ancestors($category),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Category $category): Response
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        $category->load("logo");

        return inertia("settings/categories/edit", [
            "category" => $category,
            "ancestors" => $this->ancestors($category),
            "parents" => $this->parentCategories($request->user(), $category),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCategoryRequest $request, Category $category): RedirectResponse
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        $category->fill($request->safe()->except(["archived", "logo", "remove_logo"]));

        if ($request->has("archived")) {
            $category->archived_at = $request->boolean("archived") ? ($category->archived_at ?? Carbon::now()) : null;
        }

        DB::transaction(function () use ($category): void {
            $category->save();

            if (! $category->wasChanged("archived_at")) {
                return;
            }

            if ($category->archived_at !== null) {
                $category->archiveDescendants();
            } else {
                $category->unarchiveDescendants();
            }
        });

        $this->saveLogo($request, $category);

        return to_route("categories.show", $category)->with("success", __("Category updated."));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Category $category): RedirectResponse
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        if ($category->categories()->exists()) {
            return back()->with("error", __("Delete or move its subcategories first."));
        }

        if ($request->user()->transactions()->inCategories([$category->id])->exists()) {
            return back()->with("error", __("Move its transactions to another category first."));
        }

        if ($request->user()->recurringTransactions()->where("category_id", $category->id)->exists()) {
            return back()->with("error", __("Move its recurring transactions to another category first."));
        }

        $category->delete();

        return to_route("categories.index")
            ->with("success", __("Category deleted."))
            ->with("undo", route("trash.restore", ["categories", $category->id]));
    }

    /**
     * Save the uploaded logo in place of the old one, or delete the logo when asked to.
     *
     * The category shows either a logo or an icon, never both: uploading a logo clears the
     * icon, and choosing an icon deletes the logo.
     */
    private function saveLogo(Request $request, Category $category): void
    {
        if ($request->hasFile("logo")) {
            $oldLogo = $category->logo;

            File::saveUpload($category, $request->file("logo"), FileCollection::CategoryLogos);
            $oldLogo?->forceDelete();

            $category->update(["icon" => null]);

            return;
        }

        if ($request->boolean("remove_logo") || $category->icon !== null) {
            $category->logo?->forceDelete();
        }
    }

    /**
     * Attach each category's ancestors, from its parent up to the top-level category, as an "ancestors" attribute.
     *
     * Loads all of the user's categories once and walks up from there, so it
     * runs a single query however deep the results are nested.
     *
     * @param  Collection<int, Category>  $categories
     */
    private function attachAncestors(Collection $categories, User $user): void
    {
        $all = $user->categories()->get(["id", "name", "category_id"])->keyBy("id");

        foreach ($categories as $category) {
            $ancestors = [];
            $parentId = $category->category_id;

            while ($parentId !== null && $all->has($parentId)) {
                $ancestors[] = ["id" => $parentId, "name" => $all[$parentId]->name];
                $parentId = $all[$parentId]->category_id;
            }

            $category->setAttribute("ancestors", $ancestors);
        }
    }

    /**
     * Get the categories above the given one, from its parent up to the top-level category.
     *
     * @return array<int, array{id: string, name: string}>
     */
    private function ancestors(Category $category): array
    {
        return array_map(
            fn (Category $ancestor): array => ["id" => $ancestor->id, "name" => $ancestor->name],
            $category->ancestors(),
        );
    }

    /**
     * Get the user's categories that the form can pick as a parent.
     *
     * Leaves out the given category and everything nested under it, since a
     * category cannot be moved under itself.
     *
     * @return Collection<int, Category>
     */
    private function parentCategories(User $user, ?Category $except = null): Collection
    {
        $excludedIds = $except ? [$except->id, ...$except->descendantIds()] : [];

        $parents = $user->categories()
            ->whereNotIn("id", $excludedIds)
            ->orderBy("name")
            ->with("logo")
            ->get(["id", "user_id", "name", "category_id", "color", "icon"]);

        Category::inheritColors($user, $parents);

        return $parents;
    }
}
