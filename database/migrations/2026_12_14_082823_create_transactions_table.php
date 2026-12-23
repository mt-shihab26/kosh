<?php

use App\Enums\TransactionType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid("user_id")->constrained("users")->cascadeOnDelete();
            $table->foreignUuid("account_id")->constrained("accounts");
            $table->foreignUuid("category_id")->nullable()->index()->constrained("categories");
            $table->foreignUuid("transaction_id")->nullable()->index()->constrained("transactions")->cascadeOnDelete();
            $table->foreignUuid("recurring_transaction_id")->nullable()->index()->constrained("recurring_transactions")->nullOnDelete();

            $table->string("type")->default(TransactionType::Expense);
            $table->decimal("amount", 15, 2);
            $table->decimal("exchange_rate", 30, 10)->nullable();
            $table->dateTime("occurred_at");
            $table->string("description")->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(["user_id", "occurred_at"]);
            $table->index(["user_id", "type", "occurred_at"]);
            $table->index(["account_id", "occurred_at"]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
