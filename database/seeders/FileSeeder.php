<?php

namespace Database\Seeders;

use App\Enums\FileCollection;
use App\Models\File;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Http\UploadedFile;

class FileSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * Attaches a receipt image to some of each user's latest transactions. The images are really
     * stored, so they open in the app.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $user->transactions()
                ->whereNull('transaction_id')
                ->latest('occurred_at')
                ->limit(5)
                ->get()
                ->each(fn (Transaction $transaction): File => File::saveUpload(
                    $transaction,
                    UploadedFile::fake()->image('receipt.jpg', 600, 800),
                    FileCollection::Attachments,
                ));
        });
    }
}
