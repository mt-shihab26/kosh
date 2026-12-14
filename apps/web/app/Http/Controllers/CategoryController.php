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
            ->withCount("categories")
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereLike("name", "%{$search}%")->orWhereLike("description", "%{$search}%")))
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

        $categories->each(fn (Category $category) => $category->setAttribute("totals", $category->totals()));

        return inertia("categories/index", [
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

        return inertia("categories/create", [
            "parents" => $this->parentCategories($request->user()),
            "parentId" => $parent?->id,
            "ancestors" => $parent ? [...$this->ancestors($parent), ["id" => $parent->id, "name" => $parent->name]] : [],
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

        $category->load(["category", "categories" => fn ($q) => $q->withCount("categories")->orderBy("name")]);
        $category->loadCount("transactions");
        $category->setAttribute("totals", $category->totals());
        $category->categories->each(fn (Category $subcategory) => $subcategory->setAttribute("totals", $subcategory->totals()));

        return inertia("categories/show", [
            "category" => $category,
            "ancestors" => $this->ancestors($category),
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

        $category->fill($request->safe()->except("archived"));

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

        if ($category->transactions()->exists()) {
            return back()->with("error", __("Move its transactions to another category first."));
        }

        $category->delete();

        return to_route("categories.index")->with("success", __("Category deleted."));
    }

    /**
     * Attach each category's ancestors, from the top-level category down, as an "ancestors" attribute.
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
                array_unshift($ancestors, ["id" => $parentId, "name" => $all[$parentId]->name]);
                $parentId = $all[$parentId]->category_id;
            }

            $category->setAttribute("ancestors", $ancestors);
        }
    }

    /**
     * Get the categories above the given one, from the top-level category down, for breadcrumbs.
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

        return $user->categories()
            ->whereNotIn("id", $excludedIds)
            ->orderBy("name")
            ->get(["id", "name", "category_id"]);
    }
}
