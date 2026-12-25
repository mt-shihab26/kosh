export type TAccountType = "cash" | "bank" | "mfs" | "credit_card" | "loan";

export type TCurrency = "BDT" | "USD" | "EUR" | "GBP" | "INR" | "SAR" | "AED";

export type TTransactionType = "income" | "expense";

export type TFrequency = "daily" | "weekly" | "monthly" | "yearly";

export type TBudgetPeriod = "weekly" | "monthly" | "yearly";

export type TColor =
    | "slate"
    | "red"
    | "orange"
    | "amber"
    | "green"
    | "emerald"
    | "teal"
    | "sky"
    | "blue"
    | "indigo"
    | "violet"
    | "pink";

export type TIcon =
    | "wallet"
    | "bank"
    | "cash"
    | "card"
    | "mobile"
    | "coins"
    | "savings"
    | "investment"
    | "loan"
    | "salary"
    | "business"
    | "refund"
    | "gift"
    | "food"
    | "groceries"
    | "coffee"
    | "home"
    | "rent"
    | "bills"
    | "electricity"
    | "gas"
    | "water"
    | "internet"
    | "phone"
    | "transport"
    | "car"
    | "motorbike"
    | "fuel"
    | "taxi"
    | "train"
    | "flight"
    | "travel"
    | "health"
    | "medicine"
    | "hospital"
    | "fitness"
    | "beauty"
    | "shopping"
    | "clothing"
    | "electronics"
    | "entertainment"
    | "music"
    | "games"
    | "subscription"
    | "education"
    | "books"
    | "family"
    | "kids"
    | "charity"
    | "celebration"
    | "insurance"
    | "taxes"
    | "repairs"
    | "tag"
    | "other";

export type TFileCollection = "account_logos" | "category_logos" | "attachments";

export type TNotificationType =
    | "budget_warning"
    | "budget_exceeded"
    | "recurring_reminder"
    | "recurring_due"
    | "recurring_waiting"
    | "recurring_created"
    | "import_finished"
    | "import_failed"
    | "monthly_summary";

export type TNotificationChannel = "push" | "email";
