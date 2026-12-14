<?php

namespace App\Enums;

enum AccountType: string
{
    case Cash = "cash";
    case Bank = "bank";
    case Mfs = "mfs";

    /**
     * Get the human readable label for the account type.
     */
    public function label(): string
    {
        return match ($this) {
            self::Cash => "Cash",
            self::Bank => "Bank",
            self::Mfs => "MFS",
        };
    }
}
