<?php

use App\Enums\BudgetPeriod;
use App\Enums\Currency;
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
        Schema::create('budgets', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid("user_id")->constrained("users")->cascadeOnDelete();
            $table->foreignUuid("category_id")->index()->constrained("categories")->cascadeOnDelete();

            $table->decimal("amount", 15, 2);
            $table->string("period")->default(BudgetPeriod::Monthly);
            $table->string("currency", 3)->default(Currency::Bdt);
            $table->date("starts_on");
            $table->timestamp("archived_at")->nullable();
            $table->unsignedTinyInteger("alerted_percent")->nullable();
            $table->date("alerted_from")->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(["user_id", "category_id", "period"]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
