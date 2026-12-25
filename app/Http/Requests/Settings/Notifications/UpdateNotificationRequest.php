<?php

namespace App\Http\Requests\Settings\Notifications;

use App\Http\Controllers\Settings\NotificationController;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateNotificationRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(array_keys(NotificationController::TYPES))],
            'channel' => ['required', Rule::in(['push', 'email'])],
            'is_on' => ['required', 'boolean'],
        ];
    }
}
