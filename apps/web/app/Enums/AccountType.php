<?php

namespace App\Enums;

enum AccountType: string
{
    case Cash = "cash";
    case Bank = "bank";
    case Mfs = "mfs";
    case CreditCard = "credit_card";
    case Loan = "loan";

    /**
     * Get the human readable label for the account type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Cash => "Cash",
            self::Bank => "Bank",
            self::Mfs => "MFS",
            self::CreditCard => "Credit card",
            self::Loan => "Loan",
        };
    }

    /**
     * Get the account types that hold money the user owes rather than money they have.
     *
     * @return array<int, self>
     */
    public static function liabilities(): array
    {
        return [self::CreditCard, self::Loan];
    }
}
