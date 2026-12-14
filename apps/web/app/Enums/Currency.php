<?php

namespace App\Enums;

enum Currency: string
{
    case Bdt = "BDT";
    case Usd = "USD";
    case Eur = "EUR";
    case Gbp = "GBP";
    case Inr = "INR";
    case Sar = "SAR";
    case Aed = "AED";

    /**
     * Get the human readable label for the currency.
     */
    public function label(): string
    {
        return match ($this) {
            self::Bdt => "Bangladeshi Taka (BDT)",
            self::Usd => "US Dollar (USD)",
            self::Eur => "Euro (EUR)",
            self::Gbp => "British Pound (GBP)",
            self::Inr => "Indian Rupee (INR)",
            self::Sar => "Saudi Riyal (SAR)",
            self::Aed => "UAE Dirham (AED)",
        };
    }
}
