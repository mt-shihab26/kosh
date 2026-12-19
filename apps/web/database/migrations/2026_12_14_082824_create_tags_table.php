<?php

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
        Schema::create('tags', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid("user_id")->constrained("users")->cascadeOnDelete();

            $table->string("name", 50);
            $table->string("color")->nullable();
            $table->string("description")->nullable();

            $table->timestamps();

            $table->unique(["user_id", "name"]);
        });

        Schema::create('tag_transaction', function (Blueprint $table) {
            $table->foreignUuid("tag_id")->constrained("tags")->cascadeOnDelete();
            $table->foreignUuid("transaction_id")->constrained("transactions")->cascadeOnDelete();

            $table->primary(["tag_id", "transaction_id"]);
            $table->index("transaction_id");
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tag_transaction');
        Schema::dropIfExists('tags');
    }
};
