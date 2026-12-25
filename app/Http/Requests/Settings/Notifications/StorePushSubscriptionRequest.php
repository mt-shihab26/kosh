<?php

namespace App\Http\Requests\Settings\Notifications;

use App\Rules\PushServiceEndpoint;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Minishlink\WebPush\ContentEncoding;
use NotificationChannels\WebPush\PushSubscription;

class StorePushSubscriptionRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'endpoint' => ['required', 'string', 'ascii', 'max:'.PushSubscription::ENDPOINT_MAX_LENGTH, new PushServiceEndpoint],
            'public_key' => ['required', 'string', 'max:255', 'regex:/^[A-Za-z0-9_-]+$/'],
            'auth_token' => ['required', 'string', 'max:255', 'regex:/^[A-Za-z0-9_-]+$/'],
            'content_encoding' => ['required', Rule::enum(ContentEncoding::class)],
        ];
    }
}
