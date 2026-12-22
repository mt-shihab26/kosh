<?php

namespace App\Http\Requests\Tracking\Attachments;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexAttachmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],
            'kind' => ['nullable', Rule::in(['all', 'image', 'pdf', 'other'])],
            'tag_id' => ['nullable', 'uuid', Rule::exists('tags', 'id')->withoutTrashed()->where('user_id', $this->user()->id)],
            'sort' => ['nullable', Rule::in(['latest', 'oldest', 'largest', 'name_asc'])],
        ];
    }
}
