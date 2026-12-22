<?php

namespace App\Http\Requests\Tracking\Imports;

use Illuminate\Contracts\Validation\ValidationRule;

class StoreImportRequest extends PreviewImportRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * The rows to skip are the row numbers of the file, where the header is row 1.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'skip' => ['array'],
            'skip.*' => ['integer', 'min:2'],
        ];
    }
}
