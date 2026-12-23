<?php

namespace Database\Seeders;

use App\Enums\FileCollection;
use App\Enums\TransactionType;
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
     * Attaches a receipt image to each user's latest larger purchases by card. The images are really
     * stored, so they open in the app.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $user->transactions()
                ->whereRelation('account', 'name', 'City Bank Credit Card')
                ->where('type', TransactionType::Expense)
                ->whereNull('transaction_id')
                ->where('amount', '>=', 2500)
                ->latest('occurred_at')
                ->limit(8)
                ->get()
                ->each(fn (Transaction $transaction): File => File::saveUpload(
                    $transaction,
                    UploadedFile::fake()->image('receipt.jpg', 600, 800),
                    FileCollection::Attachments,
                ));
        });
    }
}
