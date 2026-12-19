<?php

namespace App\Http\Requests\Settings;

use App\Enums\Currency;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if (config('fortify.lowercase_usernames') && is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower($this->input('email'))]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class)->ignore($this->user()->id)],
            'currency' => ['sometimes', 'required', Rule::enum(Currency::class)],
            'current_password' => [Rule::requiredIf($this->isChangingEmail()), 'nullable', 'string', 'current_password'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'current_password.required' => __('Enter your current password to change your email address.'),
        ];
    }

    /**
     * Determine if the request changes the user's email address.
     */
    private function isChangingEmail(): bool
    {
        return $this->input('email') !== $this->user()->email;
    }
}
