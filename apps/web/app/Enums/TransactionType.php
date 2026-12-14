<?php

namespace App\Enums;

enum TransactionType: string
{
    case Income = "income";
    case Expense = "expense";

    /**
     * Get the human readable label for the transaction type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Income => "Income",
            self::Expense => "Expense",
        };
    }
}
