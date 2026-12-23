<?php

namespace App\Models;

use App\Enums\FileCollection;
use App\Jobs\GenerateFileThumbnail;
use Database\Factories\FileFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Image;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * @property string $id
 * @property string $user_id
 * @property string $fileable_type
 * @property string $fileable_id
 * @property FileCollection $collection
 * @property string $disk
 * @property string $path
 * @property string $name
 * @property string $mime_type
 * @property string $extension
 * @property int $size
 * @property string $checksum
 * @property int|null $width
 * @property int|null $height
 * @property string|null $thumbnail_path
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read string $url
 * @property-read string $thumbnail_url
 * @property-read User $user
 * @property-read Account|Category|Transaction $fileable
 */
#[Fillable(['collection', 'disk', 'path', 'name', 'mime_type', 'extension', 'size', 'checksum', 'width', 'height', 'thumbnail_path'])]
#[Hidden(['disk', 'path', 'thumbnail_path'])]
#[Appends(['url', 'thumbnail_url'])]
class File extends Model
{
    /** @use HasFactory<FileFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    /**
     * The disk every file is stored on.
     */
    public const string DISK = 'local';

    /**
     * The image types that get a thumbnail and are shown inline.
     *
     * @var list<string>
     */
    public const array IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    /**
     * The most pixels an image can have to get a thumbnail. Decoding a larger one could use up all
     * the memory, even when the file itself is small.
     */
    public const int MAX_THUMBNAIL_PIXELS = 40_000_000;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'collection' => FileCollection::class,
            'size' => 'integer',
            'width' => 'integer',
            'height' => 'integer',
        ];
    }

    /**
     * Delete the stored file and its thumbnail when the row is deleted for good. A soft-deleted file
     * keeps them, so it can be restored.
     */
    protected static function booted(): void
    {
        static::forceDeleted(function (File $file): void {
            Storage::disk($file->disk)->delete(array_filter([$file->path, $file->thumbnail_path]));
        });
    }

    /**
     * Get the user that owns the file.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the model the file is attached to.
     *
     * @return MorphTo<Model, $this>
     */
    public function fileable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Get the URL that serves the file to its owner.
     *
     * @return Attribute<string, never>
     */
    protected function url(): Attribute
    {
        return Attribute::get(fn (): string => route('files.show', $this));
    }

    /**
     * Get the URL that serves the file's thumbnail, or the file itself until the thumbnail is made.
     *
     * @return Attribute<string, never>
     */
    protected function thumbnailUrl(): Attribute
    {
        return Attribute::get(fn (): string => $this->thumbnail_path !== null
            ? route('files.show', [$this, 'thumbnail' => 1])
            : $this->url);
    }

    /**
     * Determine if the file is an image that browsers can show.
     */
    public function isImage(): bool
    {
        return in_array($this->mime_type, self::IMAGE_TYPES, true);
    }

    /**
     * Save an upload as a file attached to the given model, owned by the model's user.
     *
     * Every upload is stored as its own copy, at "files/{user_id}/{collection}/{id}.{ext}". Logos are
     * squared to 256×256 WebP and stored instead of the original. Image attachments keep the
     * original and get a thumbnail from a queued job.
     *
     * @throws RuntimeException When the file can't be stored, so an upload is never lost without a word.
     */
    public static function saveUpload(Account|Category|Transaction $fileable, UploadedFile $upload, FileCollection $collection): File
    {
        $file = new File;
        $file->id = $file->newUniqueId();
        $file->user_id = $fileable->user_id;
        $file->fileable()->associate($fileable);
        $file->collection = $collection;
        $file->disk = self::DISK;
        $file->name = $upload->getClientOriginalName();

        if ($collection->isLogo()) {
            $image = Image::fromUpload($upload)->orient()->cover(256, 256)->toWebp();
            $contents = $image->toBytes();

            $file->mime_type = 'image/webp';
            $file->extension = 'webp';
            [$file->width, $file->height] = $image->dimensions();
        } else {
            $contents = $upload->getContent();
            $dimensions = @getimagesizefromstring($contents);

            $file->mime_type = $upload->getMimeType() ?? 'application/octet-stream';
            $file->extension = strtolower($upload->extension() ?: $upload->getClientOriginalExtension() ?: 'bin');
            [$file->width, $file->height] = $file->isImage() && $dimensions !== false ? [$dimensions[0], $dimensions[1]] : [null, null];
        }

        $file->path = "files/{$file->user_id}/{$collection->value}/{$file->id}.{$file->extension}";
        $file->size = strlen($contents);
        $file->checksum = hash('sha256', $contents);

        if (! Storage::disk($file->disk)->put($file->path, $contents)) {
            throw new RuntimeException('The uploaded file could not be stored.');
        }

        $file->save();

        if ($collection === FileCollection::Attachments && $file->canHaveThumbnail()) {
            GenerateFileThumbnail::dispatch($file)->afterCommit();
        }

        return $file;
    }

    /**
     * Determine if the file is an image small enough to make a thumbnail of.
     */
    public function canHaveThumbnail(): bool
    {
        return $this->isImage()
            && $this->width !== null
            && $this->height !== null
            && $this->width * $this->height <= self::MAX_THUMBNAIL_PIXELS;
    }

    /**
     * Make a 320px wide WebP thumbnail next to the file.
     */
    public function generateThumbnail(): void
    {
        if (! $this->canHaveThumbnail()) {
            return;
        }

        $path = preg_replace('/\.[^.\/]+$/', '', $this->path).'-thumb.webp';

        $thumbnail = Image::fromStorage($this->path, $this->disk)->orient()->scale(320)->toWebp();

        Storage::disk($this->disk)->put($path, $thumbnail->toBytes());

        $this->update(['thumbnail_path' => $path]);
    }
}
