<?php

namespace App\Http\Requests\Settings\Categories;

use App\Enums\Color;
use App\Enums\Icon;
use App\Models\Category;
use App\Rules\FitsStorageLimit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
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
        /** @var Category $category */
        $category = $this->route('category');

        return [
            'category_id' => [
                'nullable',
                'uuid',
                Rule::notIn([$category->id, ...$category->descendantIds()]),
                Rule::exists('categories', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'color' => ['nullable', Rule::enum(Color::class)],
            'icon' => ['nullable', Rule::enum(Icon::class)],
            'description' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:1024', 'dimensions:max_width=4000,max_height=4000', new FitsStorageLimit($this->user())],
            'remove_logo' => ['boolean'],
            'archived' => ['boolean'],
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
            'category_id.not_in' => __('A category cannot be moved under itself or one of its subcategories.'),
        ];
    }
}
