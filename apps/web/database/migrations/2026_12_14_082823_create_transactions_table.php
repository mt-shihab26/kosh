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

            $table->foreignUuid("user_id")->constrained()->cascadeOnDelete();
            $table->foreignUuid("account_id")->constrained();
            $table->foreignUuid("category_id")->nullable()->constrained();
            $table->foreignUuid("transaction_id")->nullable()->index()->constrained("transactions")->cascadeOnDelete();

            $table->string("type")->default(TransactionType::Expense);
            $table->decimal("amount", 15, 2);
            $table->dateTime("occurred_at");
            $table->string("description")->nullable();

            $table->timestamps();

            $table->index(["user_id", "occurred_at"]);
            $table->index(["user_id", "type", "occurred_at"]);
            $table->index(["account_id", "occurred_at"]);
            $table->index("category_id");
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
