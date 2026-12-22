<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Tags\IndexTagRequest;
use App\Http\Requests\Settings\Tags\ShowTagRequest;
use App\Http\Requests\Settings\Tags\StoreTagRequest;
use App\Http\Requests\Settings\Tags\UpdateTagRequest;
use App\Models\Category;
use App\Models\Tag;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Response;

class TagController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexTagRequest $request): Response
    {
        $validated = $request->validated();

        $defaults = [
            "search" => "",
            "sort" => "name_asc",
        ];

        $filters = [
            "search" => $validated["search"] ?? $defaults["search"],
            "sort" => $validated["sort"] ?? $defaults["sort"],
        ];

        $tags = $request->user()->tags()
            ->withCount("transactions")
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereContains("name", $search)->orWhereContains("description", $search)))
            ->when($filters["sort"] === "latest", fn (Builder $q) => $q->latest())
            ->when($filters["sort"] === "oldest", fn (Builder $q) => $q->oldest())
            ->when($filters["sort"] === "name_asc", fn (Builder $q) => $q->orderBy("name"))
            ->when($filters["sort"] === "name_desc", fn (Builder $q) => $q->orderByDesc("name"))
            ->limit(100)
            ->get();

        $totals = Tag::totalsFor($request->user());
        $tags->each(fn (Tag $tag) => $tag->setAttribute("totals", $totals[$tag->id] ?? []));

        return inertia("settings/tags/index", [
            "tags" => $tags,
            "defaults" => $defaults,
            "filters" => $filters,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return inertia("settings/tags/create");
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTagRequest $request): RedirectResponse
    {
        $tag = $request->user()->tags()->create($request->validated());

        return to_route("tags.show", $tag)->with("success", __("Tag created."));
    }

    /**
     * Display the specified resource.
     */
    public function show(ShowTagRequest $request, Tag $tag): Response
    {
        abort_unless($tag->user_id === $request->user()->id, 404);

        [$from, $to] = $request->bounds();

        $tag->loadCount("transactions");
        $tag->setAttribute("totals", Tag::totalsFor($request->user(), $from, $to)[$tag->id] ?? []);

        $recentTransactions = $tag->transactions()
            ->when($from, fn (Builder $q, Carbon $from) => $q->where("occurred_at", ">=", $from))
            ->when($to, fn (Builder $q, Carbon $to) => $q->where("occurred_at", "<", $to))
            ->with(["account:id,name,currency", "category:id,name,color,icon", "category.logo", "transaction:id,account_id", "transaction.account:id,name"])
            ->withCount("splits")
            ->orderByDesc("occurred_at")
            ->orderByDesc("created_at")
            ->limit(10)
            ->get();

        Category::inheritColors($request->user(), $recentTransactions->pluck("category"));

        return inertia("settings/tags/show", [
            "tag" => $tag,
            "recentTransactions" => $recentTransactions,
            "period" => $request->period(),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Tag $tag): Response
    {
        abort_unless($tag->user_id === $request->user()->id, 404);

        return inertia("settings/tags/edit", [
            "tag" => $tag,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTagRequest $request, Tag $tag): RedirectResponse
    {
        abort_unless($tag->user_id === $request->user()->id, 404);

        $tag->update($request->validated());

        return to_route("tags.show", $tag)->with("success", __("Tag updated."));
    }

    /**
     * Remove the specified resource from storage.
     *
     * The transactions stay; they only lose the tag.
     */
    public function destroy(Request $request, Tag $tag): RedirectResponse
    {
        abort_unless($tag->user_id === $request->user()->id, 404);

        $tag->delete();

        return to_route("tags.index")
            ->with("success", __("Tag deleted."))
            ->with("undo", route("trash.restore", ["tags", $tag->id]));
    }
}
