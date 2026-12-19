<?php

namespace Database\Factories;

use App\Enums\FileCollection;
use App\Models\Account;
use App\Models\File;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<File>
 */
class FileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * The row points at a path that is not stored on disk.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'id' => fake()->uuid(),
            'fileable_type' => Account::class,
            'fileable_id' => Account::inRandomOrder()->first()->id ?? Account::factory(),
            'user_id' => fn (array $attributes) => $attributes['fileable_type']::find($attributes['fileable_id'])->user_id,
            'collection' => FileCollection::Attachments,
            'disk' => File::DISK,
            'path' => fn (array $attributes) => "files/{$attributes['user_id']}/{$attributes['collection']->value}/{$attributes['id']}.{$attributes['extension']}",
            'name' => fake()->word().'.pdf',
            'mime_type' => 'application/pdf',
            'extension' => 'pdf',
            'size' => fake()->numberBetween(1_000, 1_000_000),
            'checksum' => hash('sha256', fake()->uuid()),
            'width' => null,
            'height' => null,
            'thumbnail_path' => null,
        ];
    }

    /**
     * Indicate that the file is an account's logo.
     */
    public function logo(): static
    {
        return $this->state(fn (array $attributes) => [
            'collection' => FileCollection::AccountLogos,
            'name' => fake()->word().'.png',
            'mime_type' => 'image/webp',
            'extension' => 'webp',
            'width' => 256,
            'height' => 256,
        ]);
    }
}
