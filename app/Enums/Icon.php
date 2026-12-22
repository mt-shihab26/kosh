<?php

namespace App\Enums;

/**
 * A curated icon key. The frontend maps each key to its icon component.
 */
enum Icon: string
{
    case Wallet = "wallet";
    case Bank = "bank";
    case Cash = "cash";
    case Card = "card";
    case Mobile = "mobile";
    case Coins = "coins";
    case Savings = "savings";
    case Investment = "investment";
    case Loan = "loan";
    case Salary = "salary";
    case Business = "business";
    case Refund = "refund";
    case Gift = "gift";
    case Food = "food";
    case Groceries = "groceries";
    case Coffee = "coffee";
    case Home = "home";
    case Rent = "rent";
    case Bills = "bills";
    case Electricity = "electricity";
    case Gas = "gas";
    case Water = "water";
    case Internet = "internet";
    case Phone = "phone";
    case Transport = "transport";
    case Car = "car";
    case Motorbike = "motorbike";
    case Fuel = "fuel";
    case Taxi = "taxi";
    case Train = "train";
    case Flight = "flight";
    case Travel = "travel";
    case Health = "health";
    case Medicine = "medicine";
    case Hospital = "hospital";
    case Fitness = "fitness";
    case Beauty = "beauty";
    case Shopping = "shopping";
    case Clothing = "clothing";
    case Electronics = "electronics";
    case Entertainment = "entertainment";
    case Music = "music";
    case Games = "games";
    case Subscription = "subscription";
    case Education = "education";
    case Books = "books";
    case Family = "family";
    case Kids = "kids";
    case Charity = "charity";
    case Celebration = "celebration";
    case Insurance = "insurance";
    case Taxes = "taxes";
    case Repairs = "repairs";
    case Tag = "tag";
    case Other = "other";

    /**
     * Get the human readable label for the icon.
     */
    public function label(): string
    {
        return ucfirst($this->value);
    }
}
