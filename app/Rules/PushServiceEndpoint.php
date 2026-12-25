<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Str;
use Illuminate\Translation\PotentiallyTranslatedString;

class PushServiceEndpoint implements ValidationRule
{
    /**
     * The hosts browsers get their push endpoints from: Chrome and most others, Firefox, Edge and Safari.
     *
     * @var list<string>
     */
    private const array HOSTS = [
        'fcm.googleapis.com',
        'jmt17.google.com',
        '*.push.services.mozilla.com',
        '*.notify.windows.com',
        '*.push.apple.com',
    ];

    /**
     * Check that the address belongs to a browser's push service.
     *
     * The server sends requests to it, so any other address could be used to reach something on the
     * server's own network.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $url = is_string($value) ? parse_url($value) : false;

        $isAllowed = is_array($url)
            && ($url['scheme'] ?? null) === 'https'
            && ! isset($url['user'])
            && ! isset($url['port'])
            && Str::is(self::HOSTS, $url['host'] ?? '');

        if (! $isAllowed) {
            $fail(__("Your browser's push service isn't supported."));
        }
    }
}
