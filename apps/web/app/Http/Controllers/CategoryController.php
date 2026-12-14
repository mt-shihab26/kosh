<?php

namespace App\Http\Controllers;

use App\Http\Requests\Categories\IndexCategoryRequest;
use App\Http\Requests\Categories\StoreCategoryRequest;
use App\Http\Requests\Categories\UpdateCategoryRequest;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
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
            "category" => "",
            "status" => "all",
            "sort" => "latest",
        ];

        $filters = [
            "search" => $validated["search"] ?? $defaults["search"],
            "category" => $validated["category"] ?? $defaults["category"],
            "status" => $validated["status"] ?? $defaults["status"],
            "sort" => $validated["sort"] ?? $defaults["sort"],
        ];

        $categories = $request->user()->categories()
            ->with("category")
            ->withCount("categories")
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereLike("name", "%{$search}%")->orWhereLike("description", "%{$search}%")))
            ->when($filters["category"], fn (Builder $q, string $category) => $q->where("category_id", $category))
            ->when($filters["status"] === "active", fn (Builder $q) => $q->whereNull("archived_at"))
            ->when($filters["status"] === "archived", fn (Builder $q) => $q->whereNotNull("archived_at"))
            ->when($filters["sort"] === "latest", fn (Builder $q) => $q->latest())
            ->when($filters["sort"] === "oldest", fn (Builder $q) => $q->oldest())
            ->when($filters["sort"] === "name_asc", fn (Builder $q) => $q->orderBy("name"))
            ->when($filters["sort"] === "name_desc", fn (Builder $q) => $q->orderByDesc("name"))
            ->limit(100)
            ->get();

        return inertia("categories/index", [
            "categories" => $categories,
            "parents" => $this->parents($request->user()),
            "defaults" => $defaults,
            "filters" => $filters,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request): Response
    {
        $parents = $this->parents($request->user());
        $parentId = $request->query("category");

        return inertia("categories/create", [
            "parents" => $parents,
            "parentId" => collect($parents)->contains("value", $parentId) ? $parentId : null,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCategoryRequest $request): RedirectResponse
    {
        $category = $request->user()->categories()->create($request->validated());

        return to_route("categories.show", $category)->with("success", __("Category created."));
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Category $category): Response
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        $category->load(["category", "categories" => fn ($q) => $q->orderBy("name")]);

        return inertia("categories/show", [
            "category" => $category,
            "ancestors" => array_map(fn (Category $ancestor): array => ["id" => $ancestor->id, "name" => $ancestor->name], $category->ancestors()),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Category $category): Response
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        return inertia("categories/edit", [
            "category" => $category,
            "parents" => $this->parents($request->user(), $category),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCategoryRequest $request, Category $category): RedirectResponse
    {
        abort_unless($category->user_id === $request->user()->id, 404);

        $category->fill($request->safe()->except("archived"));

        if ($request->has("archived")) {
            $category->archived_at = $request->boolean("archived") ? ($category->archived_at ?? Carbon::now()) : null;
        }

        $category->save();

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

        $category->delete();

        return to_route("categories.index")->with("success", __("Category deleted."));
    }

    /**
     * Get the user's categories as parent options, labelled with their full path.
     *
     * Leaves out the given category and everything nested under it, since a
     * category cannot be moved under itself.
     *
     * @return array<int, array{value: string, label: string}>
     */
    private function parents(User $user, ?Category $except = null): array
    {
        $categories = $user->categories()->get(["id", "name", "category_id"])->keyBy("id");
        $excludedIds = $except ? [$except->id, ...$except->descendantIds()] : [];

        return $categories
            ->reject(fn (Category $category): bool => in_array($category->id, $excludedIds, true))
            ->map(fn (Category $category): array => ["value" => $category->id, "label" => $this->path($category, $categories)])
            ->sortBy("label", SORT_NATURAL | SORT_FLAG_CASE)
            ->values()
            ->all();
    }

    /**
     * Get the category's name prefixed with the names of its parents.
     *
     * @param  Collection<string, Category>  $categories
     */
    private function path(Category $category, Collection $categories): string
    {
        $names = [$category->name];
        $parentId = $category->category_id;

        while ($parentId !== null && $categories->has($parentId)) {
            array_unshift($names, $categories[$parentId]->name);
            $parentId = $categories[$parentId]->category_id;
        }

        return implode(" › ", $names);
    }
}
