<?php

namespace App\Rules;

use App\Models\User;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Number;
use Illuminate\Translation\PotentiallyTranslatedString;

class FitsStorageLimit implements ValidationRule
{
    /**
     * Create a new rule instance.
     *
     * @param  int  $freed  The size, in bytes, of the files that the same request removes.
     */
    public function __construct(private User $user, private int $freed = 0) {}

    /**
     * Check that the uploaded file, or files, fit in the storage the user has left.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $size = collect(Arr::wrap($value))->sum(fn (mixed $file): int => $file instanceof UploadedFile ? (int) $file->getSize() : 0);

        if ($size === 0) {
            return;
        }

        $limit = config()->integer('limits.storage_per_user_mb') * 1024 * 1024;
        $used = $this->user->storageUsed();

        if ($used - $this->freed + $size > $limit) {
            $fail(__('This is more than your storage has room for. You use :used of :limit.', [
                'used' => Number::fileSize($used, maxPrecision: 1),
                'limit' => Number::fileSize($limit, maxPrecision: 1),
            ]));
        }
    }
}
