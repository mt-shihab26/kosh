<?php

use App\Enums\RecurringTransactionFrequency;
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
        Schema::create('recurring_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid("user_id")->constrained("users")->cascadeOnDelete();
            $table->foreignUuid("account_id")->index()->constrained("accounts")->cascadeOnDelete();
            $table->foreignUuid("category_id")->nullable()->index()->constrained("categories")->nullOnDelete();

            $table->string("type")->default(TransactionType::Expense);
            $table->decimal("amount", 15, 2);
            $table->string("description")->nullable();
            $table->string("frequency")->default(RecurringTransactionFrequency::Monthly);
            $table->unsignedSmallInteger("interval")->default(1);
            $table->date("starts_on");
            $table->date("next_on");
            $table->date("ends_on")->nullable();
            $table->string("timezone")->default("UTC");
            $table->boolean("auto_create")->default(false);
            $table->timestamp("due_at")->nullable();
            $table->date("reminded_for")->nullable();
            $table->date("followed_up_for")->nullable();
            $table->timestamp("archived_at")->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(["archived_at", "due_at", "next_on"]);
            $table->index(["user_id", "due_at"]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recurring_transactions');
    }
};
