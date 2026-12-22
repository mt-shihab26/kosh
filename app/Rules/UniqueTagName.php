<?php

namespace App\Rules;

use App\Models\Tag;
use App\Models\User;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class UniqueTagName implements ValidationRule
{
    /**
     * Check that the user has no other tag with the same name, whatever its case.
     *
     * Tagging a transaction matches names without case, so "Eid" and "eid" would be the same tag.
     */
    public function __construct(private User $user, private ?Tag $ignore = null) {}

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            return;
        }

        $name = mb_strtolower(Tag::normalizeName($value));

        $isTaken = $this->user->tags()
            ->when($this->ignore, fn ($query, Tag $tag) => $query->whereKeyNot($tag->id))
            ->pluck('name')
            ->contains(fn (string $existing): bool => mb_strtolower($existing) === $name);

        if ($isTaken) {
            $fail(__('You already have a tag with this name.'));
        }
    }
}
