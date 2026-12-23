<?php

namespace App\Http\Controllers\Tracking;

use App\Enums\FileCollection;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracking\Attachments\IndexAttachmentRequest;
use App\Models\Category;
use App\Models\File;
use App\Models\Tag;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Inertia\Response;

class AttachmentController extends Controller
{
    /**
     * List every file attached to the user's transactions, each with the transaction it belongs to.
     */
    public function index(IndexAttachmentRequest $request): Response
    {
        $validated = $request->validated();

        $defaults = [
            "search" => "",
            "kind" => "all",
            "tag_id" => "",
            "sort" => "latest",
        ];

        $filters = [
            "search" => $validated["search"] ?? $defaults["search"],
            "kind" => $validated["kind"] ?? $defaults["kind"],
            "tag_id" => $validated["tag_id"] ?? $defaults["tag_id"],
            "sort" => $validated["sort"] ?? $defaults["sort"],
        ];

        $attachments = $request->user()->files()
            ->where("collection", FileCollection::Attachments)
            ->with(["fileable" => fn (MorphTo $morphTo) => $morphTo->morphWith([
                Transaction::class => ["account:id,name,currency", "category:id,name,color,icon", "category.logo", "transaction:id,account_id", "transaction.account:id,name"],
            ])->morphWithCount([Transaction::class => ["splits"]])])
            ->when($filters["search"], fn (Builder $q, string $search) => $q->where(fn (Builder $q) => $q->whereContains("name", $search)->orWhereHasMorph("fileable", [Transaction::class], fn (Builder $q) => $q->whereContains("description", $search))))
            ->when($filters["tag_id"], fn (Builder $q, string $tagId) => $q->whereHasMorph("fileable", [Transaction::class], fn (Builder $q) => $q->whereHas("tags", fn (Builder $q) => $q->whereKey($tagId))))
            ->when($filters["kind"] === "image", fn (Builder $q) => $q->whereIn("mime_type", File::IMAGE_TYPES))
            ->when($filters["kind"] === "pdf", fn (Builder $q) => $q->where("mime_type", "application/pdf"))
            ->when($filters["kind"] === "other", fn (Builder $q) => $q->whereNotIn("mime_type", [...File::IMAGE_TYPES, "application/pdf"]))
            ->when($filters["sort"] === "latest", fn (Builder $q) => $q->latest()->orderByDesc("id"))
            ->when($filters["sort"] === "oldest", fn (Builder $q) => $q->oldest()->orderBy("id"))
            ->when($filters["sort"] === "largest", fn (Builder $q) => $q->orderByDesc("size")->orderBy("id"))
            ->when($filters["sort"] === "name_asc", fn (Builder $q) => $q->orderBy("name")->orderBy("id"))
            ->paginate(50)
            ->withQueryString();

        Category::inheritColors($request->user(), $attachments->getCollection()->pluck("fileable.category"));

        return inertia("tracking/attachments/index", [
            "attachments" => $attachments,
            "tags" => Tag::optionsFor($request->user()),
            "defaults" => $defaults,
            "filters" => $filters,
        ]);
    }
}
